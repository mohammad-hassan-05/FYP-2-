const socketIO = require("socket.io");

let io = null;
let allCustomer = [];
let allSeller = [];
let admin = {};

const normalizeId = (id) => (id == null || id === "" ? "" : String(id));

const addUser = (customerId, socketId, userInfo) => {
  const id = normalizeId(customerId);
  const index = allCustomer.findIndex((u) => normalizeId(u.customerId) === id);
  if (index !== -1) {
    allCustomer[index].socketId = socketId;
    allCustomer[index].userInfo = userInfo;
  } else {
    allCustomer.push({ customerId: id, socketId, userInfo });
  }
};

const addSeller = (sellerId, socketId, userInfo) => {
  const id = normalizeId(sellerId);
  const index = allSeller.findIndex((u) => normalizeId(u.sellerId) === id);
  if (index !== -1) {
    allSeller[index].socketId = socketId;
    allSeller[index].userInfo = userInfo;
  } else {
    allSeller.push({ sellerId: id, socketId, userInfo });
  }
};

const findCustomer = (customerId) =>
  allCustomer.find((c) => normalizeId(c.customerId) === normalizeId(customerId));

const findSeller = (sellerId) =>
  allSeller.find((s) => normalizeId(s.sellerId) === normalizeId(sellerId));

const remove = (socketId) => {
  allCustomer = allCustomer.filter((c) => c.socketId !== socketId);
  allSeller = allSeller.filter((s) => s.socketId !== socketId);
};

const emitToCustomer = (customerId, event, data) => {
  const customer = findCustomer(customerId);
  if (customer && io) {
    io.to(customer.socketId).emit(event, data);
  }
};

const emitToSeller = (sellerId, event, data) => {
  const seller = findSeller(sellerId.toString());
  if (seller && io) {
    io.to(seller.socketId).emit(event, data);
  }
};

const emitToAdmin = (event, data) => {
  if (admin.socketId && io) {
    io.to(admin.socketId).emit(event, data);
  }
};

const initSocket = (server) => {
  io = socketIO(server, {
    cors: {
      origin: ["http://localhost:3000", "http://localhost:5173"],
      credentials: true,
    },
  });

  io.on("connection", (soc) => {
    console.log("socket server running..");

    soc.on("add_user", (customerId, userInfo) => {
      addUser(customerId, soc.id, userInfo);
      io.emit("activeSeller", allSeller);
    });

    soc.on("add_seller", (sellerId, userInfo) => {
      addSeller(sellerId, soc.id, userInfo);
      io.emit("activeSeller", allSeller);
    });

    soc.on("send_seller_message", (msg) => {
      const customer = findCustomer(msg.receverId);
      if (customer !== undefined) {
        soc.to(customer.socketId).emit("seller_message", msg);
      }
    });

    soc.on("send_customer_message", (msg) => {
      const seller = findSeller(msg.receverId);
      if (seller !== undefined) {
        soc.to(seller.socketId).emit("customer_message", msg);
      }
    });

    soc.on("new_customer_chat", ({ sellerId, customerInfo }) => {
      const seller = findSeller(sellerId.toString());
      if (seller) {
        soc.to(seller.socketId).emit("new_customer_chat", customerInfo);
      }
    });

    soc.on("send_message_admin_to_seller", (msg) => {
      const seller = findSeller(msg.receverId);
      if (seller) {
        soc.to(seller.socketId).emit("receved_admin_message", msg);
      }
    });

    soc.on("send_message_seller_to_admin", (msg) => {
      if (admin.socketId) {
        soc.to(admin.socketId).emit("receved_seller_message", msg);
      }
    });

    soc.on("add_admin", (adminInfo) => {
      delete adminInfo.email;
      delete adminInfo.password;
      admin = adminInfo;
      admin.socketId = soc.id;
      io.emit("activeSeller", allSeller);
    });

    soc.on("disconnect", () => {
      console.log("user disconnect");
      if (admin.socketId === soc.id) {
        admin = {};
      }
      remove(soc.id);
      io.emit("activeSeller", allSeller);
    });
  });

  return io;
};

module.exports = { initSocket, emitToCustomer, emitToSeller, emitToAdmin };
