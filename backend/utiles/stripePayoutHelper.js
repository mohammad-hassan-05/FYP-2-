const stripeModel = require("../models/stripeModel");

const authOrderModel = require("../models/authOrder");

const customerOrder = require("../models/customerOrder");

const { calculateSellerTransferAmount } = require("./refundCalculator");

const { isConnectAccountReadyForTransfers } = require("./stripeConnectAccountHelper");



const stripe = require("stripe")(process.env.STRIPE_SECRET_KEY);



const getChargeIdForOrder = async (orderId) => {

  const order = await customerOrder.findById(orderId);

  if (!order?.paymentIntentId) return null;



  try {

    const pi = await stripe.paymentIntents.retrieve(order.paymentIntentId);

    return pi.latest_charge || null;

  } catch {

    return null;

  }

};



const createSellerTransfersForOrder = async (orderId, authOrders) => {

  const results = [];

  const sourceTransaction = await getChargeIdForOrder(orderId);



  for (const authOrder of authOrders) {

    const transferAmount = calculateSellerTransferAmount(authOrder);

    if (transferAmount <= 0) {

      results.push({

        authOrderId: authOrder._id.toString(),

        transferred: false,

        reason: "zero_amount",

      });

      continue;

    }



    const stripeInfo = await stripeModel.findOne({

      sellerId: authOrder.sellerId,

    });



    if (!stripeInfo?.stripeId) {

      results.push({

        authOrderId: authOrder._id.toString(),

        transferred: false,

        reason: "no_connect_account",

      });

      continue;

    }



    const connectReady = await isConnectAccountReadyForTransfers(

      stripeInfo.stripeId,

    );

    if (!connectReady) {

      results.push({

        authOrderId: authOrder._id.toString(),

        transferred: false,

        reason: "connect_not_ready",

      });

      continue;

    }



    if (authOrder.stripeTransferId) {

      results.push({

        authOrderId: authOrder._id.toString(),

        transferred: true,

        transferId: authOrder.stripeTransferId,

        amount: transferAmount,

        alreadyTransferred: true,

      });

      continue;

    }



    try {

      const payload = {

        amount: Math.round(transferAmount * 100),

        currency: "usd",

        destination: stripeInfo.stripeId,

        transfer_group: orderId.toString(),

        metadata: {

          orderId: orderId.toString(),

          authOrderId: authOrder._id.toString(),

          sellerId: authOrder.sellerId.toString(),

        },

      };



      if (sourceTransaction) {

        payload.source_transaction = sourceTransaction;

      }



      const transfer = await stripe.transfers.create(payload);



      await authOrderModel.findByIdAndUpdate(authOrder._id, {

        stripeTransferId: transfer.id,

        stripeTransferAmount: transferAmount,

        stripeTransferReversed: 0,

      });



      results.push({

        authOrderId: authOrder._id.toString(),

        transferred: true,

        transferId: transfer.id,

        amount: transferAmount,

      });

    } catch (error) {

      console.log(

        `Stripe transfer failed for authOrder ${authOrder._id}:`,

        error.message,

      );

      results.push({

        authOrderId: authOrder._id.toString(),

        transferred: false,

        reason: error.message,

      });

    }

  }



  return results;

};



const reverseSellerTransfer = async (authOrder, reversalAmount) => {

  if (!authOrder?.stripeTransferId || reversalAmount <= 0) {

    return { reversed: false, amount: 0 };

  }



  const alreadyReversed = Number(authOrder.stripeTransferReversed || 0);

  const transferTotal = Number(authOrder.stripeTransferAmount || 0);

  const remaining = Math.max(0, transferTotal - alreadyReversed);

  const reverseNow = Math.min(reversalAmount, remaining);



  const amountCents = Math.round(reverseNow * 100);

  if (amountCents <= 0) {

    return { reversed: false, amount: 0 };

  }



  const reversal = await stripe.transfers.createReversal(

    authOrder.stripeTransferId,

    { amount: amountCents },

  );



  await authOrderModel.findByIdAndUpdate(authOrder._id, {

    stripeTransferReversed: alreadyReversed + reverseNow,

  });



  return { reversed: true, reversalId: reversal.id, amount: reverseNow };

};



module.exports = {

  createSellerTransfersForOrder,

  reverseSellerTransfer,

};


