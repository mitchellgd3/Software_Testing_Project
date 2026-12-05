const { Order } = require("../../models/order");

// LO3 unit tests for R2 (box types)
// These only test the Order model, so they don't need the server running
// validateSync() returns undefined if the order is valid, otherwise the errors

describe("LO3 Order Model Unit Tests (R2)", () => {

  it.each(["Box1", "Box2"])("should accept box type %p", (boxType) => {
    const order = new Order({ type: boxType });
    expect(order.validateSync()).toBeUndefined();
  });

  it("should use Box1 when no box type is given", () => {
    const order = new Order({});
    expect(order.type).toEqual("Box1");
    expect(order.validateSync()).toBeUndefined();
  });

  it.each(["InvalidBoxType", "", null, 1])("should reject box type %p", (boxType) => {
    const order = new Order({ type: boxType });
    const error = order.validateSync();
    expect(error).toBeDefined();
    expect(error.errors.type).toBeDefined();
  });

});