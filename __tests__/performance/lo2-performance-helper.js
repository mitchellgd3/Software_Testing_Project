// LO2 Artillery helper, based on the sample performance-helper.js
// Each user now signs up with their own email as a normal User,
// instead of everyone sharing one Admin account

// Runs before each POST /register
const generateSignupData = (requestParams, ctx, ee, next) => {
  // Time plus a random string so every email is different
  const unique = Date.now() + "-" + Math.random().toString(36).slice(2, 8);

  // ctx.vars fills in the {{ }} values in the yml files
  ctx.vars["name"] = "Test PerformanceUser";
  // Starts with "test" so teardown deletes these users
  ctx.vars["email"] = "testperformanceuser-" + unique + "@test.com";
  ctx.vars["password"] = "12345";
  ctx.vars["address"] = "Somewhere X";
  ctx.vars["role"] = "User"; // not Admin

  return next();
}

// Runs before each POST /order
const generateOrderData = (requestParams, ctx, ee, next) => {
  ctx.vars["type"] = "Box1";
  ctx.vars["description"] = "{Test Order - Performance}"; // "{Test Order" means teardown deletes it

  return next();
}

// Runs before each PUT /order
const generateUpdatedOrderData = (requestParams, ctx, ee, next) => {
  ctx.vars["type"] = "Box1";
  ctx.vars["description"] = "{Test Order - Updated}";

  return next();
}

// Names must match beforeRequest in the yml files
module.exports = {
  generateSignupData,
  generateOrderData,
  generateUpdatedOrderData
};
