/*globals define*/
/*eslint-env node, browser*/
/*eslint camelcase: 0*/

/**
 * @author mmaroti / https://github.com/mmaroti
 */

'use strict';

// ------- assert -------
var TASYNC_TRACE_ENABLE = true;
function setTrace(value: any) {
  TASYNC_TRACE_ENABLE = value;
}
function assert(cond: any) {
  if (!cond) {
    throw new Error('tasync internal error');
  }
}

// ------- Future-------

var STATE_LISTEN = 0;
var STATE_REJECTED = 1;
var STATE_RESOLVED = 2;

/** Narrowing boundary for legacy `Future` ctor + `instanceof` checks inside tasync. */
type FutureRegisterTarget = {
  onResolved(value: unknown): void;
  onRejected(error: unknown): void;
};

type MutableFutureListen = {
  state: typeof STATE_LISTEN;
  value: MutableFutureListenTarget[];
};
type MutableFutureDone = {
  state: typeof STATE_REJECTED | typeof STATE_RESOLVED;
  value: unknown;
};
interface MutableFutureListenTarget extends Record<string, unknown>, FutureRegisterTarget {}
interface MutableFutureCtor {
  new (): (MutableFutureListen | MutableFutureDone) & {
    register(target: FutureRegisterTarget): void;
    resolve(value: unknown): void;
    reject(error: Error): void;
  };
}

type UntypedCtor = new (...args: unknown[]) => unknown;

var Future = function FutureImpl(this: MutableFutureListen): void {
  this.state = STATE_LISTEN;
  this.value = [];
} as unknown as MutableFutureCtor;
Future.prototype.register = function (this: MutableFutureListen, target: FutureRegisterTarget) {
  assert(this.state === STATE_LISTEN);
  assert(typeof target === 'object' && target !== null);
  this.value.push(target as MutableFutureListenTarget);
};
Future.prototype.resolve = function (this: MutableFutureListen | MutableFutureDone, value: unknown): void {
  assert(this.state === STATE_LISTEN && !(value instanceof Future));
  var listeners = (this as MutableFutureListen).value;
  var selfMutable = this;
  selfMutable.state = STATE_RESOLVED;
  selfMutable.value = value;
  var i;
  for (i = 0; i < listeners.length; ++i) {
    listeners[i]!.onResolved(value);
  }
};
Future.prototype.reject = function (this: MutableFutureListen | MutableFutureDone, error: Error): void {
  assert(this.state === STATE_LISTEN && error instanceof Error);
  var listeners = (this as MutableFutureListen).value;
  var selfMutable = this;
  selfMutable.state = STATE_REJECTED;
  selfMutable.value = error;
  var i;
  for (i = 0; i < listeners.length; ++i) {
    listeners[i]!.onRejected(error);
  }
};

// ------- Delay -------

function delay(timeout: any, value: any) {
  if (timeout < 0) {
    return value;
  }
  var future = new Future();
  setTimeout(function () {
    future.resolve(value);
  }, timeout);
  return future;
}

// ------- Lift -------

var FutureLift = function (this: any, array: any, index: any) {
  Future.call(this);
  this.array = array;
  this.index = index;
} as unknown as UntypedCtor;
FutureLift.prototype = Object.create(Future.prototype);
FutureLift.prototype.onResolved = function (this: any, value: any) {
  assert(this.state === STATE_LISTEN);
  var array = this.array;
  array[this.index] = value;
  while (++this.index < array.length) {
    value = array[this.index];
    if (value instanceof Future) {
      if (value.state === STATE_RESOLVED) {
        array[this.index] = value.value;
      } else if (value.state === STATE_LISTEN) {
        value.register(this as FutureRegisterTarget);
        return;
      } else {
        assert(value.state === STATE_REJECTED);
        this.reject(value.value);
        return;
      }
    }
  }
  this.array = null;
  this.resolve(array);
};
FutureLift.prototype.onRejected = function (this: any, error: any) {
  this.array = null;
  this.reject(error);
};
var lift = function (array: any) {
  if (!(array instanceof Array)) {
    throw new Error('array argument is expected');
  }
  var index;
  for (index = 0; index < array.length; ++index) {
    var value = array[index];
    if (value instanceof Future) {
      if (value.state === STATE_RESOLVED) {
        array[index] = value.value;
      } else if (value.state === STATE_LISTEN) {
        var futureLift = new FutureLift(array, index);
        value.register(futureLift as FutureRegisterTarget);
        return futureLift;
      } else {
        assert(value.state === STATE_REJECTED);
        return value;
      }
    }
  }
  return array;
};

// ------- Apply -------

var ROOT = {
  subframes: 0
};
var FRAME = ROOT;
var FutureApply = function tasync_trace_end(this: any, func: any, that: any, args: any, index: any) {
  Future.call(this);
  this.caller = FRAME;
  this.position = ++FRAME.subframes;
  this.subframes = 0;
  if (TASYNC_TRACE_ENABLE) {
    this.trace = new Error();
  }
  this.func = func;
  this.that = that;
  this.args = args;
  this.index = index;
} as unknown as UntypedCtor;
FutureApply.prototype = Object.create(Future.prototype);
FutureApply.prototype.getPath = function (this: any) {
  var future = this.caller,
    path = [this.position];
  while (future !== ROOT) {
    path.push(future.position);
    future = future.caller;
  }
  return path;
};
function getSlice(trace: any) {
  assert(typeof trace === 'string');
  var end = trace.indexOf('tasync_trace_start');
  if (end >= 0) {
    end = trace.lastIndexOf('\n', end) + 1;
  } else {
    if (trace.charAt(trace.length - 1) !== '\n') {
      // trace += '\n';
    }
    end = undefined;
  }
  var start = trace.indexOf('tasync_trace_end');
  if (start >= 0) {
    start = trace.indexOf('\n', start) + 1;
    if (start >= 0) {
      start = trace.indexOf('\n', start) + 1;
    }
  } else {
    start = 0;
  }
  return trace.substring(start, end);
}
function createError(error: any, future: any) {
  if (!(error instanceof Error)) {
    error = new Error(error);
  }
  if (TASYNC_TRACE_ENABLE) {
    error.trace = getSlice(error.stack);
    do {
      error.trace += '*** callback ***\n';
      error.trace += getSlice(future.trace.stack);
      future = future.caller;
    } while (future !== ROOT);
  }
  return error;
}
FutureApply.prototype.onRejected = function (this: any, error: any) {
  this.args = null;
  this.reject(error);
};
FutureApply.prototype.onResolved = function tasync_trace_start(this: any, value: any) {
  assert(this.state === STATE_LISTEN);
  var args = this.args;
  args[this.index] = value;
  while (--this.index >= 0) {
    value = args[this.index];
    if (value instanceof Future) {
      if (value.state === STATE_RESOLVED) {
        args[this.index] = value.value;
      } else if (value.state === STATE_LISTEN) {
        value.register(this as FutureRegisterTarget);
        return;
      } else {
        assert(value.state === STATE_REJECTED);
        this.reject(value.value);
        return;
      }
    }
  }
  assert(FRAME === ROOT);
  FRAME = this;
  this.args = null;
  try {
    value = this.func.apply(this.that, args);
  } catch (error) {
    FRAME = ROOT;
    this.reject(createError(error, this));
    return;
  }
  FRAME = ROOT;
  if (value instanceof Future) {
    assert(value.state === STATE_LISTEN);
    this.onResolved = this.resolve;
    value.register(this as FutureRegisterTarget);
  } else {
    this.resolve(value);
  }
};
var apply = function (func: any, args: any, that: any) {
  if (typeof func !== 'function') {
    throw new Error('function argument is expected');
  } else if (!(args instanceof Array)) {
    throw new Error('array argument is expected');
  }
  var index = args.length;
  while (--index >= 0) {
    var value = args[index];
    if (value instanceof Future) {
      if (value.state === STATE_LISTEN) {
        var futureApply = new FutureApply(func, that, args, index);
        value.register(futureApply as FutureRegisterTarget);
        return futureApply;
      } else if (value.state === STATE_RESOLVED) {
        args[index] = value.value;
      } else {
        assert(value.state === STATE_REJECTED);
        return value;
      }
    }
  }
  return func.apply(that, args);
};

// ------- Call -------

var FutureCall = function tasync_trace_end(this: any, args: any, index: any) {
  Future.call(this);
  this.caller = FRAME;
  this.position = ++FRAME.subframes;
  this.subframes = 0;
  if (TASYNC_TRACE_ENABLE) {
    this.trace = new Error();
  }
  this.args = args;
  this.index = index;
} as unknown as UntypedCtor;
FutureCall.prototype = Object.create(Future.prototype);
FutureCall.prototype.getPath = FutureApply.prototype.getPath;
FutureCall.prototype.onRejected = FutureApply.prototype.onRejected;
var FUNCTION_CALL = Function.call;
FutureCall.prototype.onResolved = function tasync_trace_start(this: any, value: any) {
  assert(this.state === STATE_LISTEN);
  var args = this.args;
  args[this.index] = value;
  while (--this.index >= 0) {
    value = args[this.index];
    if (value instanceof Future) {
      if (value.state === STATE_RESOLVED) {
        args[this.index] = value.value;
      } else if (value.state === STATE_LISTEN) {
        value.register(this as FutureRegisterTarget);
        return;
      } else {
        assert(value.state === STATE_REJECTED);
        this.reject(value.value);
        return;
      }
    }
  }
  assert(FRAME === ROOT);
  FRAME = this;
  this.args = null;
  try {
    var func = args[0];
    args[0] = null;
    value = FUNCTION_CALL.apply(func, args);
  } catch (error) {
    FRAME = ROOT;
    this.reject(createError(error, this));
    return;
  }
  FRAME = ROOT;
  if (value instanceof Future) {
    assert(value.state === STATE_LISTEN);
    this.onResolved = this.resolve;
    value.register(this as FutureRegisterTarget);
  } else {
    this.resolve(value);
  }
};
var call: (...args: any[]) => unknown = function () {
  var index = arguments.length;
  while (--index >= 0) {
    var value = arguments[index];
    if (value instanceof Future) {
      if (value.state === STATE_LISTEN) {
        var futureCall = new FutureCall(arguments, index);
        value.register(futureCall as FutureRegisterTarget);
        return futureCall;
      } else if (value.state === STATE_RESOLVED) {
        arguments[index] = value.value;
      } else {
        assert(value.state === STATE_REJECTED);
        return value;
      }
    }
  }
  var func = arguments[0];
  return (Function.call.apply as (...args: unknown[]) => unknown)(func, arguments);
};

// ------- TryCatch -------

var FutureTryCatch = function FutureTryCatch(this: any, handler: any) {
  Future.call(this);
  this.handler = handler;
} as unknown as UntypedCtor;
FutureTryCatch.prototype = Object.create(Future.prototype);
FutureTryCatch.prototype.onRejected = function (this: any, error: any) {
  try {
    var value = this.handler(error);
    if (value instanceof Future) {
      this.onRejected = Future.prototype.reject;
      value.register(this as FutureRegisterTarget);
    } else {
      this.resolve(value);
    }
  } catch (err) {
    this.reject(err);
  }
};
FutureTryCatch.prototype.onResolved = Future.prototype.resolve;
function trycatch(func: any, handler: any) {
  if (typeof func !== 'function' || typeof handler !== 'function') {
    throw new Error('function arguments are expected');
  }
  try {
    var value = func();
    if (value instanceof Future) {
      var futureTry = new FutureTryCatch(handler);
      value.register(futureTry as FutureRegisterTarget);
      return futureTry;
    } else {
      return value;
    }
  } catch (error) {
    return handler(error);
  }
}

// ------- Wrap -------

function wrap(func: any) {
  if (typeof func !== 'function') {
    throw new Error('function argument is expected');
  }
  if (func.tasync_wraped === undefined) {
    func.tasync_wraped = function (this: any) {
      var args = arguments;
      var future = new Future();
      args[args.length++] = function (error: any, value: any) {
        if (error) {
          future.reject(error instanceof Error ? error : new Error(error));
        } else {
          future.resolve(value);
        }
      };
      func.apply(this, args);
      if (future.state === STATE_LISTEN) {
        return future;
      } else if (future.state === STATE_RESOLVED) {
        return future.value;
      } else {
        assert(future.state === STATE_REJECTED);
        throw future.value;
      }
    };
    func.tasync_wraped.tasync_unwraped = func;
  }
  return func.tasync_wraped;
}

// ------- Unwrap -------

var UnwrapListener = function UnwrapListener(this: any, callback: any) {
  this.callback = callback;
} as unknown as UntypedCtor;
UnwrapListener.prototype.onRejected = function (this: any, error: any) {
  this.callback(error);
};
UnwrapListener.prototype.onResolved = function (this: any, value: any) {
  this.callback(null, value);
};
function unwrap(func: any) {
  if (typeof func !== 'function') {
    throw new Error('function argument is expected');
  }
  if (func.tasync_unwraped === undefined) {
    func.tasync_unwraped = function (this: any) {
      var args = arguments;
      var callback = args[--args.length];
      assert(typeof callback === 'function');
      var value;
      try {
        value = func.apply(this, args);
      } catch (error) {
        callback(error);
        return;
      }
      if (value instanceof Future) {
        assert(value.state === STATE_LISTEN);
        var listener = new UnwrapListener(callback);
        value.register(listener as FutureRegisterTarget);
      } else {
        callback(null, value);
      }
    };
    func.tasync_unwraped.tasync_wraped = func;
  }
  return func.tasync_unwraped;
}

// ------- Throttle -------

var FutureThrottle = function FutureThrottle(this: any, func: any, that: any, args: any) {
  Future.call(this);
  this.func = func;
  this.that = that;
  this.args = args;
  this.caller = FRAME;
  this.position = ++FRAME.subframes;
  this.path = this.getPath();
} as unknown as UntypedCtor;
FutureThrottle.prototype = Object.create(Future.prototype);
FutureThrottle.prototype.execute = function (this: any) {
  var value;
  try {
    assert(FRAME === ROOT);
    FRAME = this;
    value = this.func.apply(this.that, this.args);
    FRAME = ROOT;
  } catch (error) {
    FRAME = ROOT;
    this.reject(error);
    return;
  }
  if (value instanceof Future) {
    assert(value.state === STATE_LISTEN);
    value.register(this as FutureRegisterTarget);
  } else {
    this.resolve(value);
  }
};
FutureThrottle.prototype.getPath = FutureApply.prototype.getPath;
FutureThrottle.prototype.onResolved = Future.prototype.resolve;
FutureThrottle.prototype.onRejected = Future.prototype.reject;
FutureThrottle.prototype.compare = function (this: any, second: any) {
  var first = this.path;
  second = second.path;
  var i,
    limit = first.length < second.length ? first.length : second.length;
  for (i = 0; i < limit; ++i) {
    if (first[i] !== second[i]) {
      return first[i] - second[i];
    }
  }
  return first.length - second.length;
};
var ThrottleListener = function ThrottleListener(this: any, limit: any) {
  this.running = 0;
  this.limit = limit;
  this.queue = [];
} as unknown as UntypedCtor;
function priorityQueueInsert(queue: any, elem: any) {
  var low = 0;
  var high = queue.length;
  while (low < high) {
    var mid = Math.floor((low + high) / 2);
    assert(low <= mid && mid < high);
    if (elem.compare(queue[mid]) < 0) {
      low = mid + 1;
    } else {
      high = mid;
    }
  }
  queue.splice(low, 0, elem);
}
ThrottleListener.prototype.execute = function (this: any, func: any, that: any, args: any) {
  if (this.running < this.limit) {
    var value = func.apply(that, args);
    if (value instanceof Future) {
      assert(value.state === STATE_LISTEN);
      ++this.running;
      value.register(this as FutureRegisterTarget);
    }
    return value;
  } else {
    var future = new FutureThrottle(func, that, args);
    priorityQueueInsert(this.queue, future);
    return future;
  }
};
ThrottleListener.prototype.onResolved = function (this: any) {
  if (this.queue.length > 0) {
    var future = this.queue.pop();
    future.register(this as FutureRegisterTarget);
    future.execute();
  } else {
    --this.running;
  }
};
ThrottleListener.prototype.onRejected = ThrottleListener.prototype.onResolved;

// TODO: prevent recursion, otheriwise throttle will not work
function throttle(func: any, limit: any) {
  if (typeof func !== 'function') {
    throw new Error('function argument is expected');
  } else if (typeof limit !== 'number') {
    throw new Error('number argument is expected');
  }
  var listener = new ThrottleListener(limit) as unknown as {
    execute(func: (...args: never[]) => unknown, that: unknown, args: IArguments): unknown;
  };
  return function (this: any) {
    return listener.execute(func, this, arguments);
  };
}

// ------- Join -------

var FutureJoin = function FutureJoin(this: any, first: any) {
  Future.call(this);
  this.first = first;
  this.missing = first instanceof Future && first.state === STATE_LISTEN ? 1 : 0;
} as unknown as UntypedCtor;
FutureJoin.prototype = Object.create(Future.prototype);
FutureJoin.prototype.onResolved = function /*value*/
(this: any) {
  if (--this.missing === 0) {
    assert(this.state !== STATE_RESOLVED);
    if (this.state === STATE_LISTEN) {
      if (this.first instanceof Future) {
        assert(this.first.state === STATE_RESOLVED);
        this.resolve(this.first.value);
      } else {
        this.resolve(this.first);
      }
    }
  }
};
FutureJoin.prototype.onRejected = function (this: any, error: any) {
  if (this.state === STATE_LISTEN) {
    this.reject(error);
  }
};
function join(first: any, second: any) {
  if (first instanceof Future && first.state === STATE_REJECTED) {
    return first;
  } else if (second instanceof Future) {
    if (second.state === STATE_RESOLVED) {
      return first;
    } else if (second.state === STATE_REJECTED) {
      return second;
    }
  } else {
    return first;
  }
  if (!(first instanceof FutureJoin)) {
    first = new FutureJoin(first);
  }
  first.missing += 1;
  second.register(first as FutureRegisterTarget);
  return first;
}

// ------- TASYNC -------

var TASYNC = {
  setTrace: setTrace,
  delay: delay,
  lift: lift,
  apply: apply,
  call: call,
  trycatch: trycatch,
  wrap: wrap,
  unwrap: unwrap,
  throttle: throttle,
  join: join
};
export default TASYNC;
