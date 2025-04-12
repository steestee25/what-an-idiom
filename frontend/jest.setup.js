if (typeof global.setImmediate === 'undefined') {
    const immediateFunc = (callback, ...args) => {
      return setTimeout(callback, 0, ...args);
    };
  
    immediateFunc.__promisify__ = () => Promise.resolve();
  
    global.setImmediate = immediateFunc;
  }
  