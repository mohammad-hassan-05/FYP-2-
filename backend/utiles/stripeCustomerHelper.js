const customerModel = require("../models/customerModel");
const stripe = require("stripe")(process.env.STRIPE_SECRET_KEY);

const getOrCreateStripeCustomer = async (customerId) => {
  const customerDoc = await customerModel.findById(customerId);
  if (!customerDoc) {
    throw new Error("Customer not found");
  }

  if (customerDoc.stripeCustomerId) {
    return customerDoc.stripeCustomerId;
  }

  const stripeCustomer = await stripe.customers.create({
    email: customerDoc.email,
    name: customerDoc.name,
    metadata: {
      appCustomerId: customerDoc._id.toString(),
    },
  });

  await customerModel.findByIdAndUpdate(customerDoc._id, {
    stripeCustomerId: stripeCustomer.id,
  });

  return stripeCustomer.id;
};

module.exports = {
  getOrCreateStripeCustomer,
};
