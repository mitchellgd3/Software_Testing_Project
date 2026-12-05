const axios = require("axios");
const {prepare} = require("../setup/test-helper");

// LO3 tests for R1 (admin privileges) and R2 (invalid box types)
// S1 to S3 are already covered by the sample tests:
// S1 is "should not update user role" in api.users-simple.test.js
// S2 is "should fail unauthorized access actions" in api.users-generic.test.js
// S3 is "should get all users" in api.users-admin.test.js
// R3 (response time) is tested with Artillery in __tests__/performance/lo2-performance-test.yml

describe("LO3 Admin Privilege Tests (R1)", () => {

  it("should not give the admin role when registering (S4)", async () => {
    // Sign up asking to be an Admin, which a normal sign-up shouldn't be able to do
    const response = await axios.post(prepare("/register"), {
      "name": "User AdminRequest",
      "role": "Admin",
      "email": "testuseradminrequest@test.com",
      "password": "12345",
      "address": "Somewhere 10"
    });

    // The sign-up should still work
    expect(response.status).toEqual(201);
    // but the account should be a normal User
    // Fails for now because /register gives Admin to anyone who asks for it (the R1 defect)
    expect(response.data.role).toEqual("User");
  });

});


describe("LO3 Box Type Tests (R2)", () => {

  // Holds the login token header for the order requests, set in beforeAll
  let ordersConfig = null;

  beforeAll(async () => {
    // Use a new user so only these tests add orders for it
    // Teardown deletes users with emails starting with "test"
    await axios.post(prepare("/register"), {
      "name": "User Orders",
      "role": "User",
      "email": "testuserorders@test.com",
      "password": "12345",
      "address": "Somewhere 10"
    });

    const login = await axios.post(prepare("/login"), {
      email: "testuserorders@test.com",
      password: "12345"
    });

    const {accessToken} = login.data;

    // Without this the order routes return 401
    ordersConfig = {
      headers: { Authorization: `Bearer ${accessToken}` }
    };
  });

  // Valid box types should be added
  it.each(["Box1", "Box2"])("should add an order with box type %p", async (boxType) => {
    // Teardown deletes orders with "Test Order" in the description
    const response = await axios.post(prepare("/order"), {
      "type": boxType,
      "description": "{Test Order}"
    }, ordersConfig);

    expect(response.status).toEqual(201);
    expect(response.data.type).toEqual(boxType);
  });

  // No box type should default to Box1
  it("should add an order with no box type as Box1", async () => {
    const response = await axios.post(prepare("/order"), {
      "description": "{Test Order}"
    }, ordersConfig);

    expect(response.status).toEqual(201);
    expect(response.data.type).toEqual("Box1");
  });

  // Invalid box types should get a 400 and not be saved
  it.each(["InvalidBoxType", "", null, 1])("should fail to add an order with box type %p", async (boxType) => {
    // Makes the test fail if the catch below never runs
    expect.assertions(2);
    // Count this user's orders before trying to add a bad one
    const ordersBefore = await axios.get(prepare("/orders/all"), ordersConfig);

    // axios throws on a 400, so the status is checked in the catch
    await axios.post(prepare("/order"), {
      "type": boxType,
      "description": "{Test Order}"
    }, ordersConfig).catch(error => {
      expect(error.response.status).toEqual(400);
    });

    // Then count again, if the number hasn't changed nothing was saved
    const ordersAfter = await axios.get(prepare("/orders/all"), ordersConfig);
    expect(ordersAfter.data.length).toEqual(ordersBefore.data.length);
  });

});