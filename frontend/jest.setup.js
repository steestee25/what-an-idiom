if (typeof global.setImmediate === 'undefined') {
  const immediateFunc = (callback, ...args) => {
    return setTimeout(callback, 0, ...args);
  };

  immediateFunc.__promisify__ = () => Promise.resolve();

  global.setImmediate = immediateFunc;
}

const originalError = console.error;

beforeAll(() => {
  jest.spyOn(console, 'error').mockImplementation((msg, ...args) => {
    if (
      typeof msg === 'string' &&
      msg.includes('Warning: An update to') &&
      msg.includes('was not wrapped in act')
    ) {
      return;
    }
    originalError(msg, ...args);
  });
});
