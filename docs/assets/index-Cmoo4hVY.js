// \0rolldown/runtime.js
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __commonJSMin = (cb, mod) => () => (mod || (cb((mod = { exports: {} }).exports, mod, mod.exports), cb = null), mod.exports);
var __copyProps = (to, from, except, desc) => {
	if (from && typeof from === "object" || typeof from === "function") {
		for (let key of __getOwnPropNames(from)) if (!__hasOwnProp.call(to, key) && key !== except) {
			desc = __getOwnPropDesc(from, key);
			__defProp(to, key, {
				get: desc && desc.get && !desc.configurable ? desc.get : () => from[key],
				enumerable: !desc || desc.enumerable
			});
		}
	}
	return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(isNodeMode || !mod || !mod.__esModule || !__hasOwnProp.call(mod, "default") ? __defProp(target, "default", {
	value: mod,
	enumerable: true
}) : target, mod));
// \0vite/modulepreload-polyfill.js
(function polyfill() {
	const relList = document.createElement("link").relList;
	if (relList && relList.supports && relList.supports("modulepreload")) return;
	for (const link of document.querySelectorAll("link[rel=\"modulepreload\"]")) processPreload(link);
	new MutationObserver((mutations) => {
		for (const mutation of mutations) {
			if (mutation.type !== "childList") continue;
			for (const node of mutation.addedNodes) if (node.tagName === "LINK" && node.rel === "modulepreload") processPreload(node);
		}
	}).observe(document, {
		childList: true,
		subtree: true
	});
	function getFetchOpts(link) {
		const fetchOpts = {};
		if (link.integrity) fetchOpts.integrity = link.integrity;
		if (link.referrerPolicy) fetchOpts.referrerPolicy = link.referrerPolicy;
		if (link.crossOrigin === "use-credentials") fetchOpts.credentials = "include";
		else if (link.crossOrigin === "anonymous") fetchOpts.credentials = "omit";
		else fetchOpts.credentials = "same-origin";
		return fetchOpts;
	}
	function processPreload(link) {
		if (link.ep) return;
		link.ep = true;
		const fetchOpts = getFetchOpts(link);
		fetch(link.href, fetchOpts);
	}
})();
// node_modules/scheduler/cjs/scheduler.production.js
/**
* @license React
* scheduler.production.js
*
* Copyright (c) Meta Platforms, Inc. and affiliates.
*
* This source code is licensed under the MIT license found in the
* LICENSE file in the root directory of this source tree.
*/
var require_scheduler_production = /* @__PURE__ */ __commonJSMin(((exports) => {
	function push(heap, node) {
		var index = heap.length;
		heap.push(node);
		a: for (; 0 < index;) {
			var parentIndex = index - 1 >>> 1, parent = heap[parentIndex];
			if (0 < compare(parent, node)) heap[parentIndex] = node, heap[index] = parent, index = parentIndex;
			else break a;
		}
	}
	function peek(heap) {
		return 0 === heap.length ? null : heap[0];
	}
	function pop(heap) {
		if (0 === heap.length) return null;
		var first = heap[0], last = heap.pop();
		if (last !== first) {
			heap[0] = last;
			a: for (var index = 0, length = heap.length, halfLength = length >>> 1; index < halfLength;) {
				var leftIndex = 2 * (index + 1) - 1, left = heap[leftIndex], rightIndex = leftIndex + 1, right = heap[rightIndex];
				if (0 > compare(left, last)) rightIndex < length && 0 > compare(right, left) ? (heap[index] = right, heap[rightIndex] = last, index = rightIndex) : (heap[index] = left, heap[leftIndex] = last, index = leftIndex);
				else if (rightIndex < length && 0 > compare(right, last)) heap[index] = right, heap[rightIndex] = last, index = rightIndex;
				else break a;
			}
		}
		return first;
	}
	function compare(a, b) {
		var diff = a.sortIndex - b.sortIndex;
		return 0 !== diff ? diff : a.id - b.id;
	}
	exports.unstable_now = void 0;
	if ("object" === typeof performance && "function" === typeof performance.now) {
		var localPerformance = performance;
		exports.unstable_now = function() {
			return localPerformance.now();
		};
	} else {
		var localDate = Date, initialTime = localDate.now();
		exports.unstable_now = function() {
			return localDate.now() - initialTime;
		};
	}
	var taskQueue = [];
	var timerQueue = [];
	var taskIdCounter = 1;
	var currentTask = null;
	var currentPriorityLevel = 3;
	var isPerformingWork = !1;
	var isHostCallbackScheduled = !1;
	var isHostTimeoutScheduled = !1;
	var needsPaint = !1;
	var localSetTimeout = "function" === typeof setTimeout ? setTimeout : null;
	var localClearTimeout = "function" === typeof clearTimeout ? clearTimeout : null;
	var localSetImmediate = "undefined" !== typeof setImmediate ? setImmediate : null;
	function advanceTimers(currentTime) {
		for (var timer = peek(timerQueue); null !== timer;) {
			if (null === timer.callback) pop(timerQueue);
			else if (timer.startTime <= currentTime) pop(timerQueue), timer.sortIndex = timer.expirationTime, push(taskQueue, timer);
			else break;
			timer = peek(timerQueue);
		}
	}
	function handleTimeout(currentTime) {
		isHostTimeoutScheduled = !1;
		advanceTimers(currentTime);
		if (!isHostCallbackScheduled) if (null !== peek(taskQueue)) isHostCallbackScheduled = !0, isMessageLoopRunning || (isMessageLoopRunning = !0, schedulePerformWorkUntilDeadline());
		else {
			var firstTimer = peek(timerQueue);
			null !== firstTimer && requestHostTimeout(handleTimeout, firstTimer.startTime - currentTime);
		}
	}
	var isMessageLoopRunning = !1;
	var taskTimeoutID = -1;
	var frameInterval = 5;
	var startTime = -1;
	function shouldYieldToHost() {
		return needsPaint ? !0 : exports.unstable_now() - startTime < frameInterval ? !1 : !0;
	}
	function performWorkUntilDeadline() {
		needsPaint = !1;
		if (isMessageLoopRunning) {
			var currentTime = exports.unstable_now();
			startTime = currentTime;
			var hasMoreWork = !0;
			try {
				a: {
					isHostCallbackScheduled = !1;
					isHostTimeoutScheduled && (isHostTimeoutScheduled = !1, localClearTimeout(taskTimeoutID), taskTimeoutID = -1);
					isPerformingWork = !0;
					var previousPriorityLevel = currentPriorityLevel;
					try {
						b: {
							advanceTimers(currentTime);
							for (currentTask = peek(taskQueue); null !== currentTask && !(currentTask.expirationTime > currentTime && shouldYieldToHost());) {
								var callback = currentTask.callback;
								if ("function" === typeof callback) {
									currentTask.callback = null;
									currentPriorityLevel = currentTask.priorityLevel;
									var continuationCallback = callback(currentTask.expirationTime <= currentTime);
									currentTime = exports.unstable_now();
									if ("function" === typeof continuationCallback) {
										currentTask.callback = continuationCallback;
										advanceTimers(currentTime);
										hasMoreWork = !0;
										break b;
									}
									currentTask === peek(taskQueue) && pop(taskQueue);
									advanceTimers(currentTime);
								} else pop(taskQueue);
								currentTask = peek(taskQueue);
							}
							if (null !== currentTask) hasMoreWork = !0;
							else {
								var firstTimer = peek(timerQueue);
								null !== firstTimer && requestHostTimeout(handleTimeout, firstTimer.startTime - currentTime);
								hasMoreWork = !1;
							}
						}
						break a;
					} finally {
						currentTask = null, currentPriorityLevel = previousPriorityLevel, isPerformingWork = !1;
					}
					hasMoreWork = void 0;
				}
			} finally {
				hasMoreWork ? schedulePerformWorkUntilDeadline() : isMessageLoopRunning = !1;
			}
		}
	}
	var schedulePerformWorkUntilDeadline;
	if ("function" === typeof localSetImmediate) schedulePerformWorkUntilDeadline = function() {
		localSetImmediate(performWorkUntilDeadline);
	};
	else if ("undefined" !== typeof MessageChannel) {
		var channel = new MessageChannel(), port = channel.port2;
		channel.port1.onmessage = performWorkUntilDeadline;
		schedulePerformWorkUntilDeadline = function() {
			port.postMessage(null);
		};
	} else schedulePerformWorkUntilDeadline = function() {
		localSetTimeout(performWorkUntilDeadline, 0);
	};
	function requestHostTimeout(callback, ms) {
		taskTimeoutID = localSetTimeout(function() {
			callback(exports.unstable_now());
		}, ms);
	}
	exports.unstable_IdlePriority = 5;
	exports.unstable_ImmediatePriority = 1;
	exports.unstable_LowPriority = 4;
	exports.unstable_NormalPriority = 3;
	exports.unstable_Profiling = null;
	exports.unstable_UserBlockingPriority = 2;
	exports.unstable_cancelCallback = function(task) {
		task.callback = null;
	};
	exports.unstable_forceFrameRate = function(fps) {
		0 > fps || 125 < fps ? console.error("forceFrameRate takes a positive int between 0 and 125, forcing frame rates higher than 125 fps is not supported") : frameInterval = 0 < fps ? Math.floor(1e3 / fps) : 5;
	};
	exports.unstable_getCurrentPriorityLevel = function() {
		return currentPriorityLevel;
	};
	exports.unstable_next = function(eventHandler) {
		switch (currentPriorityLevel) {
			case 1:
			case 2:
			case 3:
				var priorityLevel = 3;
				break;
			default: priorityLevel = currentPriorityLevel;
		}
		var previousPriorityLevel = currentPriorityLevel;
		currentPriorityLevel = priorityLevel;
		try {
			return eventHandler();
		} finally {
			currentPriorityLevel = previousPriorityLevel;
		}
	};
	exports.unstable_requestPaint = function() {
		needsPaint = !0;
	};
	exports.unstable_runWithPriority = function(priorityLevel, eventHandler) {
		switch (priorityLevel) {
			case 1:
			case 2:
			case 3:
			case 4:
			case 5: break;
			default: priorityLevel = 3;
		}
		var previousPriorityLevel = currentPriorityLevel;
		currentPriorityLevel = priorityLevel;
		try {
			return eventHandler();
		} finally {
			currentPriorityLevel = previousPriorityLevel;
		}
	};
	exports.unstable_scheduleCallback = function(priorityLevel, callback, options) {
		var currentTime = exports.unstable_now();
		"object" === typeof options && null !== options ? (options = options.delay, options = "number" === typeof options && 0 < options ? currentTime + options : currentTime) : options = currentTime;
		switch (priorityLevel) {
			case 1:
				var timeout = -1;
				break;
			case 2:
				timeout = 250;
				break;
			case 5:
				timeout = 0x3fffffff;
				break;
			case 4:
				timeout = 1e4;
				break;
			default: timeout = 5e3;
		}
		timeout = options + timeout;
		priorityLevel = {
			id: taskIdCounter++,
			callback,
			priorityLevel,
			startTime: options,
			expirationTime: timeout,
			sortIndex: -1
		};
		options > currentTime ? (priorityLevel.sortIndex = options, push(timerQueue, priorityLevel), null === peek(taskQueue) && priorityLevel === peek(timerQueue) && (isHostTimeoutScheduled ? (localClearTimeout(taskTimeoutID), taskTimeoutID = -1) : isHostTimeoutScheduled = !0, requestHostTimeout(handleTimeout, options - currentTime))) : (priorityLevel.sortIndex = timeout, push(taskQueue, priorityLevel), isHostCallbackScheduled || isPerformingWork || (isHostCallbackScheduled = !0, isMessageLoopRunning || (isMessageLoopRunning = !0, schedulePerformWorkUntilDeadline())));
		return priorityLevel;
	};
	exports.unstable_shouldYield = shouldYieldToHost;
	exports.unstable_wrapCallback = function(callback) {
		var parentPriorityLevel = currentPriorityLevel;
		return function() {
			var previousPriorityLevel = currentPriorityLevel;
			currentPriorityLevel = parentPriorityLevel;
			try {
				return callback.apply(this, arguments);
			} finally {
				currentPriorityLevel = previousPriorityLevel;
			}
		};
	};
}));
// node_modules/scheduler/index.js
var require_scheduler = /* @__PURE__ */ __commonJSMin(((exports, module) => {
	module.exports = require_scheduler_production();
}));
// node_modules/react/cjs/react.production.js
/**
* @license React
* react.production.js
*
* Copyright (c) Meta Platforms, Inc. and affiliates.
*
* This source code is licensed under the MIT license found in the
* LICENSE file in the root directory of this source tree.
*/
var require_react_production = /* @__PURE__ */ __commonJSMin(((exports) => {
	var REACT_ELEMENT_TYPE = Symbol.for("react.transitional.element");
	var REACT_PORTAL_TYPE = Symbol.for("react.portal");
	var REACT_FRAGMENT_TYPE = Symbol.for("react.fragment");
	var REACT_STRICT_MODE_TYPE = Symbol.for("react.strict_mode");
	var REACT_PROFILER_TYPE = Symbol.for("react.profiler");
	var REACT_CONSUMER_TYPE = Symbol.for("react.consumer");
	var REACT_CONTEXT_TYPE = Symbol.for("react.context");
	var REACT_FORWARD_REF_TYPE = Symbol.for("react.forward_ref");
	var REACT_SUSPENSE_TYPE = Symbol.for("react.suspense");
	var REACT_MEMO_TYPE = Symbol.for("react.memo");
	var REACT_LAZY_TYPE = Symbol.for("react.lazy");
	var REACT_ACTIVITY_TYPE = Symbol.for("react.activity");
	var REACT_VIEW_TRANSITION_TYPE = Symbol.for("react.view_transition");
	var MAYBE_ITERATOR_SYMBOL = Symbol.iterator;
	function getIteratorFn(maybeIterable) {
		if (null === maybeIterable || "object" !== typeof maybeIterable) return null;
		maybeIterable = MAYBE_ITERATOR_SYMBOL && maybeIterable[MAYBE_ITERATOR_SYMBOL] || maybeIterable["@@iterator"];
		return "function" === typeof maybeIterable ? maybeIterable : null;
	}
	var ReactNoopUpdateQueue = {
		isMounted: function() {
			return !1;
		},
		enqueueForceUpdate: function() {},
		enqueueReplaceState: function() {},
		enqueueSetState: function() {}
	};
	var assign = Object.assign;
	var emptyObject = {};
	function Component(props, context, updater) {
		this.props = props;
		this.context = context;
		this.refs = emptyObject;
		this.updater = updater || ReactNoopUpdateQueue;
	}
	Component.prototype.isReactComponent = {};
	Component.prototype.setState = function(partialState, callback) {
		if ("object" !== typeof partialState && "function" !== typeof partialState && null != partialState) throw Error("takes an object of state variables to update or a function which returns an object of state variables.");
		this.updater.enqueueSetState(this, partialState, callback, "setState");
	};
	Component.prototype.forceUpdate = function(callback) {
		this.updater.enqueueForceUpdate(this, callback, "forceUpdate");
	};
	function ComponentDummy() {}
	ComponentDummy.prototype = Component.prototype;
	function PureComponent(props, context, updater) {
		this.props = props;
		this.context = context;
		this.refs = emptyObject;
		this.updater = updater || ReactNoopUpdateQueue;
	}
	var pureComponentPrototype = PureComponent.prototype = new ComponentDummy();
	pureComponentPrototype.constructor = PureComponent;
	assign(pureComponentPrototype, Component.prototype);
	pureComponentPrototype.isPureReactComponent = !0;
	var isArrayImpl = Array.isArray;
	function noop() {}
	var ReactSharedInternals = {
		H: null,
		A: null,
		T: null,
		S: null
	};
	var hasOwnProperty = Object.prototype.hasOwnProperty;
	function ReactElement(type, key, props) {
		var refProp = props.ref;
		return {
			$$typeof: REACT_ELEMENT_TYPE,
			type,
			key,
			ref: void 0 !== refProp ? refProp : null,
			props
		};
	}
	function cloneAndReplaceKey(oldElement, newKey) {
		return ReactElement(oldElement.type, newKey, oldElement.props);
	}
	function isValidElement(object) {
		return "object" === typeof object && null !== object && object.$$typeof === REACT_ELEMENT_TYPE;
	}
	function escape(key) {
		var escaperLookup = {
			"=": "=0",
			":": "=2"
		};
		return "$" + key.replace(/[=:]/g, function(match) {
			return escaperLookup[match];
		});
	}
	var userProvidedKeyEscapeRegex = /\/+/g;
	function getElementKey(element, index) {
		return "object" === typeof element && null !== element && null != element.key ? escape("" + element.key) : index.toString(36);
	}
	function resolveThenable(thenable) {
		switch (thenable.status) {
			case "fulfilled": return thenable.value;
			case "rejected": throw thenable.reason;
			default: switch ("string" === typeof thenable.status ? thenable.then(noop, noop) : (thenable.status = "pending", thenable.then(function(fulfilledValue) {
				"pending" === thenable.status && (thenable.status = "fulfilled", thenable.value = fulfilledValue);
			}, function(error) {
				"pending" === thenable.status && (thenable.status = "rejected", thenable.reason = error);
			})), thenable.status) {
				case "fulfilled": return thenable.value;
				case "rejected": throw thenable.reason;
			}
		}
		throw thenable;
	}
	function mapIntoArray(children, array, escapedPrefix, nameSoFar, callback) {
		var type = typeof children;
		if ("undefined" === type || "boolean" === type) children = null;
		var invokeCallback = !1;
		if (null === children) invokeCallback = !0;
		else switch (type) {
			case "bigint":
			case "string":
			case "number":
				invokeCallback = !0;
				break;
			case "object": switch (children.$$typeof) {
				case REACT_ELEMENT_TYPE:
				case REACT_PORTAL_TYPE:
					invokeCallback = !0;
					break;
				case REACT_LAZY_TYPE: return invokeCallback = children._init, mapIntoArray(invokeCallback(children._payload), array, escapedPrefix, nameSoFar, callback);
			}
		}
		if (invokeCallback) return callback = callback(children), invokeCallback = "" === nameSoFar ? "." + getElementKey(children, 0) : nameSoFar, isArrayImpl(callback) ? (escapedPrefix = "", null != invokeCallback && (escapedPrefix = invokeCallback.replace(userProvidedKeyEscapeRegex, "$&/") + "/"), mapIntoArray(callback, array, escapedPrefix, "", function(c) {
			return c;
		})) : null != callback && (isValidElement(callback) && (callback = cloneAndReplaceKey(callback, escapedPrefix + (null == callback.key || children && children.key === callback.key ? "" : ("" + callback.key).replace(userProvidedKeyEscapeRegex, "$&/") + "/") + invokeCallback)), array.push(callback)), 1;
		invokeCallback = 0;
		var nextNamePrefix = "" === nameSoFar ? "." : nameSoFar + ":";
		if (isArrayImpl(children)) for (var i = 0; i < children.length; i++) nameSoFar = children[i], type = nextNamePrefix + getElementKey(nameSoFar, i), invokeCallback += mapIntoArray(nameSoFar, array, escapedPrefix, type, callback);
		else if (i = getIteratorFn(children), "function" === typeof i) for (children = i.call(children), i = 0; !(nameSoFar = children.next()).done;) nameSoFar = nameSoFar.value, type = nextNamePrefix + getElementKey(nameSoFar, i++), invokeCallback += mapIntoArray(nameSoFar, array, escapedPrefix, type, callback);
		else if ("object" === type) {
			if ("function" === typeof children.then) return mapIntoArray(resolveThenable(children), array, escapedPrefix, nameSoFar, callback);
			array = String(children);
			throw Error("Objects are not valid as a React child (found: " + ("[object Object]" === array ? "object with keys {" + Object.keys(children).join(", ") + "}" : array) + "). If you meant to render a collection of children, use an array instead.");
		}
		return invokeCallback;
	}
	function mapChildren(children, func, context) {
		if (null == children) return children;
		var result = [], count = 0;
		mapIntoArray(children, result, "", "", function(child) {
			return func.call(context, child, count++);
		});
		return result;
	}
	function lazyInitializer(payload) {
		if (-1 === payload._status) {
			var thenable = (0, payload._result)();
			thenable.then(function(moduleObject) {
				if (0 === payload._status || -1 === payload._status) payload._status = 1, payload._result = moduleObject, void 0 === thenable.status && (thenable.status = "fulfilled", thenable.value = moduleObject);
			}, function(error) {
				if (0 === payload._status || -1 === payload._status) payload._status = 2, payload._result = error, void 0 === thenable.status && (thenable.status = "rejected", thenable.reason = error);
			});
			-1 === payload._status && (payload._status = 0, payload._result = thenable);
		}
		if (1 === payload._status) return payload._result.default;
		throw payload._result;
	}
	var reportGlobalError = "function" === typeof reportError ? reportError : function(error) {
		if ("object" === typeof window && "function" === typeof window.ErrorEvent) {
			var event = new window.ErrorEvent("error", {
				bubbles: !0,
				cancelable: !0,
				message: "object" === typeof error && null !== error && "string" === typeof error.message ? String(error.message) : String(error),
				error
			});
			if (!window.dispatchEvent(event)) return;
		} else if ("object" === typeof process && "function" === typeof process.emit) {
			process.emit("uncaughtException", error);
			return;
		}
		console.error(error);
	};
	function startTransition(scope) {
		var prevTransition = ReactSharedInternals.T, currentTransition = {};
		currentTransition.types = null !== prevTransition ? prevTransition.types : null;
		ReactSharedInternals.T = currentTransition;
		try {
			var returnValue = scope(), onStartTransitionFinish = ReactSharedInternals.S;
			null !== onStartTransitionFinish && onStartTransitionFinish(currentTransition, returnValue);
			"object" === typeof returnValue && null !== returnValue && "function" === typeof returnValue.then && returnValue.then(noop, reportGlobalError);
		} catch (error) {
			reportGlobalError(error);
		} finally {
			null !== prevTransition && null !== currentTransition.types && (prevTransition.types = currentTransition.types), ReactSharedInternals.T = prevTransition;
		}
	}
	function addTransitionType(type) {
		var transition = ReactSharedInternals.T;
		if (null !== transition) {
			var transitionTypes = transition.types;
			null === transitionTypes ? transition.types = [type] : -1 === transitionTypes.indexOf(type) && transitionTypes.push(type);
		} else startTransition(addTransitionType.bind(null, type));
	}
	var Children = {
		map: mapChildren,
		forEach: function(children, forEachFunc, forEachContext) {
			mapChildren(children, function() {
				forEachFunc.apply(this, arguments);
			}, forEachContext);
		},
		count: function(children) {
			var n = 0;
			mapChildren(children, function() {
				n++;
			});
			return n;
		},
		toArray: function(children) {
			return mapChildren(children, function(child) {
				return child;
			}) || [];
		},
		only: function(children) {
			if (!isValidElement(children)) throw Error("React.Children.only expected to receive a single React element child.");
			return children;
		}
	};
	exports.Activity = REACT_ACTIVITY_TYPE;
	exports.Children = Children;
	exports.Component = Component;
	exports.Fragment = REACT_FRAGMENT_TYPE;
	exports.Profiler = REACT_PROFILER_TYPE;
	exports.PureComponent = PureComponent;
	exports.StrictMode = REACT_STRICT_MODE_TYPE;
	exports.Suspense = REACT_SUSPENSE_TYPE;
	exports.ViewTransition = REACT_VIEW_TRANSITION_TYPE;
	exports.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE = ReactSharedInternals;
	exports.__COMPILER_RUNTIME = {
		__proto__: null,
		c: function(size) {
			return ReactSharedInternals.H.useMemoCache(size);
		}
	};
	exports.addTransitionType = addTransitionType;
	exports.cache = function(fn) {
		return function() {
			return fn.apply(null, arguments);
		};
	};
	exports.cacheSignal = function() {
		return null;
	};
	exports.cloneElement = function(element, config, children) {
		if (null === element || void 0 === element) throw Error("The argument must be a React element, but you passed " + element + ".");
		var props = assign({}, element.props), key = element.key;
		if (null != config) for (propName in void 0 !== config.key && (key = "" + config.key), config) !hasOwnProperty.call(config, propName) || "key" === propName || "__self" === propName || "__source" === propName || "ref" === propName && void 0 === config.ref || (props[propName] = config[propName]);
		var propName = arguments.length - 2;
		if (1 === propName) props.children = children;
		else if (1 < propName) {
			for (var childArray = Array(propName), i = 0; i < propName; i++) childArray[i] = arguments[i + 2];
			props.children = childArray;
		}
		return ReactElement(element.type, key, props);
	};
	exports.createContext = function(defaultValue) {
		defaultValue = {
			$$typeof: REACT_CONTEXT_TYPE,
			_currentValue: defaultValue,
			_currentValue2: defaultValue,
			_threadCount: 0,
			Provider: null,
			Consumer: null
		};
		defaultValue.Provider = defaultValue;
		defaultValue.Consumer = {
			$$typeof: REACT_CONSUMER_TYPE,
			_context: defaultValue
		};
		return defaultValue;
	};
	exports.createElement = function(type, config, children) {
		var propName, props = {}, key = null;
		if (null != config) for (propName in void 0 !== config.key && (key = "" + config.key), config) hasOwnProperty.call(config, propName) && "key" !== propName && "__self" !== propName && "__source" !== propName && (props[propName] = config[propName]);
		var childrenLength = arguments.length - 2;
		if (1 === childrenLength) props.children = children;
		else if (1 < childrenLength) {
			for (var childArray = Array(childrenLength), i = 0; i < childrenLength; i++) childArray[i] = arguments[i + 2];
			props.children = childArray;
		}
		if (type && type.defaultProps) for (propName in childrenLength = type.defaultProps, childrenLength) void 0 === props[propName] && (props[propName] = childrenLength[propName]);
		return ReactElement(type, key, props);
	};
	exports.createRef = function() {
		return { current: null };
	};
	exports.forwardRef = function(render) {
		return {
			$$typeof: REACT_FORWARD_REF_TYPE,
			render
		};
	};
	exports.isValidElement = isValidElement;
	exports.lazy = function(ctor) {
		return {
			$$typeof: REACT_LAZY_TYPE,
			_payload: {
				_status: -1,
				_result: ctor
			},
			_init: lazyInitializer
		};
	};
	exports.memo = function(type, compare) {
		return {
			$$typeof: REACT_MEMO_TYPE,
			type,
			compare: void 0 === compare ? null : compare
		};
	};
	exports.startTransition = startTransition;
	exports.unstable_useCacheRefresh = function() {
		return ReactSharedInternals.H.useCacheRefresh();
	};
	exports.use = function(usable) {
		return ReactSharedInternals.H.use(usable);
	};
	exports.useActionState = function(action, initialState, permalink) {
		return ReactSharedInternals.H.useActionState(action, initialState, permalink);
	};
	exports.useCallback = function(callback, deps) {
		return ReactSharedInternals.H.useCallback(callback, deps);
	};
	exports.useContext = function(Context) {
		return ReactSharedInternals.H.useContext(Context);
	};
	exports.useDebugValue = function() {};
	exports.useDeferredValue = function(value, initialValue) {
		return ReactSharedInternals.H.useDeferredValue(value, initialValue);
	};
	exports.useEffect = function(create, deps) {
		return ReactSharedInternals.H.useEffect(create, deps);
	};
	exports.useEffectEvent = function(callback) {
		return ReactSharedInternals.H.useEffectEvent(callback);
	};
	exports.useId = function() {
		return ReactSharedInternals.H.useId();
	};
	exports.useImperativeHandle = function(ref, create, deps) {
		return ReactSharedInternals.H.useImperativeHandle(ref, create, deps);
	};
	exports.useInsertionEffect = function(create, deps) {
		return ReactSharedInternals.H.useInsertionEffect(create, deps);
	};
	exports.useLayoutEffect = function(create, deps) {
		return ReactSharedInternals.H.useLayoutEffect(create, deps);
	};
	exports.useMemo = function(create, deps) {
		return ReactSharedInternals.H.useMemo(create, deps);
	};
	exports.useOptimistic = function(passthrough, reducer) {
		return ReactSharedInternals.H.useOptimistic(passthrough, reducer);
	};
	exports.useReducer = function(reducer, initialArg, init) {
		return ReactSharedInternals.H.useReducer(reducer, initialArg, init);
	};
	exports.useRef = function(initialValue) {
		return ReactSharedInternals.H.useRef(initialValue);
	};
	exports.useState = function(initialState) {
		return ReactSharedInternals.H.useState(initialState);
	};
	exports.useSyncExternalStore = function(subscribe, getSnapshot, getServerSnapshot) {
		return ReactSharedInternals.H.useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
	};
	exports.useTransition = function() {
		return ReactSharedInternals.H.useTransition();
	};
	exports.version = "19.3.1";
}));
// node_modules/react/index.js
var require_react = /* @__PURE__ */ __commonJSMin(((exports, module) => {
	module.exports = require_react_production();
}));
// node_modules/react-dom/cjs/react-dom.production.js
/**
* @license React
* react-dom.production.js
*
* Copyright (c) Meta Platforms, Inc. and affiliates.
*
* This source code is licensed under the MIT license found in the
* LICENSE file in the root directory of this source tree.
*/
var require_react_dom_production = /* @__PURE__ */ __commonJSMin(((exports) => {
	var React = require_react();
	function formatProdErrorMessage(code) {
		var url = "https://react.dev/errors/" + code;
		if (1 < arguments.length) {
			url += "?args[]=" + encodeURIComponent(arguments[1]);
			for (var i = 2; i < arguments.length; i++) url += "&args[]=" + encodeURIComponent(arguments[i]);
		}
		return "Minified React error #" + code + "; visit " + url + " for the full message or use the non-minified dev environment for full errors and additional helpful warnings.";
	}
	function noop() {}
	var Internals = {
		d: {
			f: noop,
			r: function() {
				throw Error(formatProdErrorMessage(522));
			},
			D: noop,
			C: noop,
			L: noop,
			m: noop,
			X: noop,
			S: noop,
			M: noop
		},
		p: 0,
		findDOMNode: null
	};
	var REACT_PORTAL_TYPE = Symbol.for("react.portal");
	var REACT_RECOVERABLE_TYPE = Symbol.for("react.recoverable");
	var REACT_OPTIMISTIC_KEY = Symbol.for("react.optimistic_key");
	function createPortal$1(children, containerInfo, implementation) {
		var key = 3 < arguments.length && void 0 !== arguments[3] ? arguments[3] : null;
		return {
			$$typeof: REACT_PORTAL_TYPE,
			key: null == key ? null : key === REACT_OPTIMISTIC_KEY ? REACT_OPTIMISTIC_KEY : "" + key,
			children,
			containerInfo,
			implementation
		};
	}
	var ReactSharedInternals = React.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE;
	function getCrossOriginStringAs(as, input) {
		if ("font" === as) return "";
		if ("string" === typeof input) return "use-credentials" === input ? input : "";
	}
	exports.__DOM_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE = Internals;
	exports.browser = function(reason) {
		return {
			$$typeof: REACT_RECOVERABLE_TYPE,
			_reason: reason
		};
	};
	exports.createPortal = function(children, container) {
		var key = 2 < arguments.length && void 0 !== arguments[2] ? arguments[2] : null;
		if (!container || 1 !== container.nodeType && 9 !== container.nodeType && 11 !== container.nodeType) throw Error(formatProdErrorMessage(299));
		return createPortal$1(children, container, null, key);
	};
	exports.flushSync = function(fn) {
		var previousTransition = ReactSharedInternals.T, previousUpdatePriority = Internals.p;
		try {
			if (ReactSharedInternals.T = null, Internals.p = 2, fn) return fn();
		} finally {
			ReactSharedInternals.T = previousTransition, Internals.p = previousUpdatePriority, Internals.d.f();
		}
	};
	exports.preconnect = function(href, options) {
		"string" === typeof href && (options ? (options = options.crossOrigin, options = "string" === typeof options ? "use-credentials" === options ? options : "" : void 0) : options = null, Internals.d.C(href, options));
	};
	exports.prefetchDNS = function(href) {
		"string" === typeof href && Internals.d.D(href);
	};
	exports.preinit = function(href, options) {
		if ("string" === typeof href && options && "string" === typeof options.as) {
			var as = options.as, crossOrigin = getCrossOriginStringAs(as, options.crossOrigin), integrity = "string" === typeof options.integrity ? options.integrity : void 0, fetchPriority = "string" === typeof options.fetchPriority ? options.fetchPriority : void 0;
			"style" === as ? Internals.d.S(href, "string" === typeof options.precedence ? options.precedence : void 0, {
				crossOrigin,
				integrity,
				fetchPriority
			}) : "script" === as && Internals.d.X(href, {
				crossOrigin,
				integrity,
				fetchPriority,
				nonce: "string" === typeof options.nonce ? options.nonce : void 0
			});
		}
	};
	exports.preinitModule = function(href, options) {
		if ("string" === typeof href) if ("object" === typeof options && null !== options) {
			if (null == options.as || "script" === options.as) {
				var crossOrigin = getCrossOriginStringAs(options.as, options.crossOrigin);
				Internals.d.M(href, {
					crossOrigin,
					integrity: "string" === typeof options.integrity ? options.integrity : void 0,
					nonce: "string" === typeof options.nonce ? options.nonce : void 0,
					fetchPriority: "string" === typeof options.fetchPriority ? options.fetchPriority : void 0
				});
			}
		} else options ?? Internals.d.M(href);
	};
	exports.preload = function(href, options) {
		if ("string" === typeof href && "object" === typeof options && null !== options && "string" === typeof options.as) {
			var as = options.as, crossOrigin = getCrossOriginStringAs(as, options.crossOrigin);
			Internals.d.L(href, as, {
				crossOrigin,
				integrity: "string" === typeof options.integrity ? options.integrity : void 0,
				nonce: "string" === typeof options.nonce ? options.nonce : void 0,
				type: "string" === typeof options.type ? options.type : void 0,
				fetchPriority: "string" === typeof options.fetchPriority ? options.fetchPriority : void 0,
				referrerPolicy: "string" === typeof options.referrerPolicy ? options.referrerPolicy : void 0,
				imageSrcSet: "string" === typeof options.imageSrcSet ? options.imageSrcSet : void 0,
				imageSizes: "string" === typeof options.imageSizes ? options.imageSizes : void 0,
				media: "string" === typeof options.media ? options.media : void 0
			});
		}
	};
	exports.preloadModule = function(href, options) {
		if ("string" === typeof href) if (options) {
			var crossOrigin = getCrossOriginStringAs(options.as, options.crossOrigin);
			Internals.d.m(href, {
				as: "string" === typeof options.as && "script" !== options.as ? options.as : void 0,
				crossOrigin,
				integrity: "string" === typeof options.integrity ? options.integrity : void 0,
				nonce: "string" === typeof options.nonce ? options.nonce : void 0,
				fetchPriority: "string" === typeof options.fetchPriority ? options.fetchPriority : void 0
			});
		} else Internals.d.m(href);
	};
	exports.requestFormReset = function(form) {
		Internals.d.r(form);
	};
	exports.unstable_batchedUpdates = function(fn, a) {
		return fn(a);
	};
	exports.useFormState = function(action, initialState, permalink) {
		return ReactSharedInternals.H.useFormState(action, initialState, permalink);
	};
	exports.useFormStatus = function() {
		return ReactSharedInternals.H.useHostTransitionStatus();
	};
	exports.version = "19.3.1";
}));
// node_modules/react-dom/index.js
var require_react_dom = /* @__PURE__ */ __commonJSMin(((exports, module) => {
	function checkDCE() {
		if (typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ === "undefined" || typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE !== "function") return;
		try {
			__REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(checkDCE);
		} catch (err) {
			console.error(err);
		}
	}
	checkDCE();
	module.exports = require_react_dom_production();
}));
// node_modules/react-dom/cjs/react-dom-client.production.js
/**
* @license React
* react-dom-client.production.js
*
* Copyright (c) Meta Platforms, Inc. and affiliates.
*
* This source code is licensed under the MIT license found in the
* LICENSE file in the root directory of this source tree.
*/
var require_react_dom_client_production = /* @__PURE__ */ __commonJSMin(((exports) => {
	var Scheduler = require_scheduler();
	var React = require_react();
	var ReactDOM = require_react_dom();
	function formatProdErrorMessage(code) {
		var url = "https://react.dev/errors/" + code;
		if (1 < arguments.length) {
			url += "?args[]=" + encodeURIComponent(arguments[1]);
			for (var i = 2; i < arguments.length; i++) url += "&args[]=" + encodeURIComponent(arguments[i]);
		}
		return "Minified React error #" + code + "; visit " + url + " for the full message or use the non-minified dev environment for full errors and additional helpful warnings.";
	}
	function isValidContainer(node) {
		return !(!node || 1 !== node.nodeType && 9 !== node.nodeType && 11 !== node.nodeType);
	}
	function getNearestMountedFiber(fiber) {
		for (var node = fiber, nextNode = node; nextNode && !nextNode.alternate;) node = nextNode, 0 !== (node.flags & 4098) && (fiber = node.return), nextNode = node.return;
		for (; node.return;) node = node.return;
		return 3 === node.tag ? fiber : null;
	}
	function getSuspenseInstanceFromFiber(fiber) {
		if (13 === fiber.tag) {
			var suspenseState = fiber.memoizedState;
			null === suspenseState && (fiber = fiber.alternate, null !== fiber && (suspenseState = fiber.memoizedState));
			if (null !== suspenseState) return suspenseState.dehydrated;
		}
		return null;
	}
	function getActivityInstanceFromFiber(fiber) {
		if (31 === fiber.tag) {
			var activityState = fiber.memoizedState;
			null === activityState && (fiber = fiber.alternate, null !== fiber && (activityState = fiber.memoizedState));
			if (null !== activityState) return activityState.dehydrated;
		}
		return null;
	}
	function assertIsMounted(fiber) {
		if (getNearestMountedFiber(fiber) !== fiber) throw Error(formatProdErrorMessage(188));
	}
	function findCurrentFiberUsingSlowPath(fiber) {
		var alternate = fiber.alternate;
		if (!alternate) {
			alternate = getNearestMountedFiber(fiber);
			if (null === alternate) throw Error(formatProdErrorMessage(188));
			return alternate !== fiber ? null : fiber;
		}
		for (var a = fiber, b = alternate;;) {
			var parentA = a.return;
			if (null === parentA) break;
			var parentB = parentA.alternate;
			if (null === parentB) {
				b = parentA.return;
				if (null !== b) {
					a = b;
					continue;
				}
				break;
			}
			if (parentA.child === parentB.child) {
				for (parentB = parentA.child; parentB;) {
					if (parentB === a) return assertIsMounted(parentA), fiber;
					if (parentB === b) return assertIsMounted(parentA), alternate;
					parentB = parentB.sibling;
				}
				throw Error(formatProdErrorMessage(188));
			}
			if (a.return !== b.return) a = parentA, b = parentB;
			else {
				for (var didFindChild = !1, child$0 = parentA.child; child$0;) {
					if (child$0 === a) {
						didFindChild = !0;
						a = parentA;
						b = parentB;
						break;
					}
					if (child$0 === b) {
						didFindChild = !0;
						b = parentA;
						a = parentB;
						break;
					}
					child$0 = child$0.sibling;
				}
				if (!didFindChild) {
					for (child$0 = parentB.child; child$0;) {
						if (child$0 === a) {
							didFindChild = !0;
							a = parentB;
							b = parentA;
							break;
						}
						if (child$0 === b) {
							didFindChild = !0;
							b = parentB;
							a = parentA;
							break;
						}
						child$0 = child$0.sibling;
					}
					if (!didFindChild) throw Error(formatProdErrorMessage(189));
				}
			}
			if (a.alternate !== b) throw Error(formatProdErrorMessage(190));
		}
		if (3 !== a.tag) throw Error(formatProdErrorMessage(188));
		return a.stateNode.current === a ? fiber : alternate;
	}
	function findCurrentHostFiberImpl(node) {
		var tag = node.tag;
		if (5 === tag || 26 === tag || 27 === tag || 6 === tag) return node;
		for (node = node.child; null !== node;) {
			tag = findCurrentHostFiberImpl(node);
			if (null !== tag) return tag;
			node = node.sibling;
		}
		return null;
	}
	function traverseVisibleInstancesAndTextInstances(child, searchWithinHosts, fn, a, b, c) {
		for (; null !== child;) {
			if ((5 === child.tag || 27 === child.tag || 6 === child.tag) && fn(child, a, b, c) || (22 !== child.tag || null === child.memoizedState) && (searchWithinHosts || 5 !== child.tag && 27 !== child.tag) && traverseVisibleInstancesAndTextInstances(child.child, searchWithinHosts, fn, a, b, c)) return !0;
			child = child.sibling;
		}
		return !1;
	}
	function getFragmentParentInstanceOrContainerFiber(fiber) {
		for (fiber = fiber.return; null !== fiber;) {
			if (3 === fiber.tag || 5 === fiber.tag || 27 === fiber.tag) return fiber;
			fiber = fiber.return;
		}
		return null;
	}
	function fiberIsPortaledIntoHost(fiber) {
		var foundPortalParent = !1;
		for (fiber = fiber.return; null !== fiber;) {
			4 === fiber.tag && (foundPortalParent = !0);
			if (3 === fiber.tag || 5 === fiber.tag || 27 === fiber.tag) break;
			fiber = fiber.return;
		}
		return foundPortalParent;
	}
	function getFragmentInstanceOrTextInstanceSiblings(fiber) {
		var result = [null, null], parentHostFiber = getFragmentParentInstanceOrContainerFiber(fiber);
		if (null === parentHostFiber) return result;
		findFragmentInstanceOrTextInstanceSiblings(result, fiber, parentHostFiber.child, { foundSelf: !1 });
		return result;
	}
	function findFragmentInstanceOrTextInstanceSiblings(result, self, child, state) {
		for (; null !== child;) {
			if (child === self) state.foundSelf = !0;
			else if (5 === child.tag || 27 === child.tag || 6 === child.tag) {
				if (state.foundSelf) return result[1] = child, !0;
				result[0] = child;
			} else if ((22 !== child.tag || null === child.memoizedState) && findFragmentInstanceOrTextInstanceSiblings(result, self, child.child, state)) return !0;
			child = child.sibling;
		}
		return !1;
	}
	function getInstanceFromHostFiber(fiber) {
		switch (fiber.tag) {
			case 5:
			case 27:
			case 6: return fiber.stateNode;
			case 3: return fiber.stateNode.containerInfo;
			default: throw Error(formatProdErrorMessage(559));
		}
	}
	var searchTarget = null;
	var searchBoundary = null;
	function isFiberPrecedingCheck(child, target, boundary) {
		return child === boundary ? !0 : child === target ? (searchTarget = child, !0) : !1;
	}
	function isFiberFollowingCheck(child, target, boundary) {
		return child === boundary ? (searchBoundary = child, !1) : child === target ? (null !== searchBoundary && (searchTarget = child), !0) : !1;
	}
	function getParentForFragmentAncestors(inst) {
		if (null === inst) return null;
		do
			inst = null === inst ? null : inst.return;
		while (inst && 5 !== inst.tag && 27 !== inst.tag && 3 !== inst.tag);
		return inst ? inst : null;
	}
	function getLowestCommonAncestor(instA, instB, getParent) {
		for (var depthA = 0, tempA = instA; tempA; tempA = getParent(tempA)) depthA++;
		tempA = 0;
		for (var tempB = instB; tempB; tempB = getParent(tempB)) tempA++;
		for (; 0 < depthA - tempA;) instA = getParent(instA), depthA--;
		for (; 0 < tempA - depthA;) instB = getParent(instB), tempA--;
		for (; depthA--;) {
			if (instA === instB || null !== instB && instA === instB.alternate) return instA;
			instA = getParent(instA);
			instB = getParent(instB);
		}
		return null;
	}
	var assign = Object.assign;
	var REACT_LEGACY_ELEMENT_TYPE = Symbol.for("react.element");
	var REACT_ELEMENT_TYPE = Symbol.for("react.transitional.element");
	var REACT_PORTAL_TYPE = Symbol.for("react.portal");
	var REACT_FRAGMENT_TYPE = Symbol.for("react.fragment");
	var REACT_STRICT_MODE_TYPE = Symbol.for("react.strict_mode");
	var REACT_PROFILER_TYPE = Symbol.for("react.profiler");
	var REACT_CONSUMER_TYPE = Symbol.for("react.consumer");
	var REACT_CONTEXT_TYPE = Symbol.for("react.context");
	var REACT_FORWARD_REF_TYPE = Symbol.for("react.forward_ref");
	var REACT_SUSPENSE_TYPE = Symbol.for("react.suspense");
	var REACT_SUSPENSE_LIST_TYPE = Symbol.for("react.suspense_list");
	var REACT_MEMO_TYPE = Symbol.for("react.memo");
	var REACT_LAZY_TYPE = Symbol.for("react.lazy");
	var REACT_ACTIVITY_TYPE = Symbol.for("react.activity");
	var REACT_LEGACY_HIDDEN_TYPE = Symbol.for("react.legacy_hidden");
	var REACT_MEMO_CACHE_SENTINEL = Symbol.for("react.memo_cache_sentinel");
	var REACT_VIEW_TRANSITION_TYPE = Symbol.for("react.view_transition");
	var REACT_RECOVERABLE_TYPE = Symbol.for("react.recoverable");
	var MAYBE_ITERATOR_SYMBOL = Symbol.iterator;
	function getIteratorFn(maybeIterable) {
		if (null === maybeIterable || "object" !== typeof maybeIterable) return null;
		maybeIterable = MAYBE_ITERATOR_SYMBOL && maybeIterable[MAYBE_ITERATOR_SYMBOL] || maybeIterable["@@iterator"];
		return "function" === typeof maybeIterable ? maybeIterable : null;
	}
	var REACT_CLIENT_REFERENCE = Symbol.for("react.client.reference");
	function getComponentNameFromType(type) {
		if (null == type) return null;
		if ("function" === typeof type) return type.$$typeof === REACT_CLIENT_REFERENCE ? null : type.displayName || type.name || null;
		if ("string" === typeof type) return type;
		switch (type) {
			case REACT_FRAGMENT_TYPE: return "Fragment";
			case REACT_PROFILER_TYPE: return "Profiler";
			case REACT_STRICT_MODE_TYPE: return "StrictMode";
			case REACT_SUSPENSE_TYPE: return "Suspense";
			case REACT_SUSPENSE_LIST_TYPE: return "SuspenseList";
			case REACT_ACTIVITY_TYPE: return "Activity";
			case REACT_VIEW_TRANSITION_TYPE: return "ViewTransition";
		}
		if ("object" === typeof type) switch (type.$$typeof) {
			case REACT_PORTAL_TYPE: return "Portal";
			case REACT_CONTEXT_TYPE: return type.displayName || "Context";
			case REACT_CONSUMER_TYPE: return (type._context.displayName || "Context") + ".Consumer";
			case REACT_FORWARD_REF_TYPE:
				var innerType = type.render;
				type = type.displayName;
				type || (type = innerType.displayName || innerType.name || "", type = "" !== type ? "ForwardRef(" + type + ")" : "ForwardRef");
				return type;
			case REACT_MEMO_TYPE: return innerType = type.displayName || null, null !== innerType ? innerType : getComponentNameFromType(type.type) || "Memo";
			case REACT_LAZY_TYPE:
				innerType = type._payload;
				type = type._init;
				try {
					return getComponentNameFromType(type(innerType));
				} catch (x) {}
		}
		return null;
	}
	var isArrayImpl = Array.isArray;
	var ReactSharedInternals = React.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE;
	var ReactDOMSharedInternals = ReactDOM.__DOM_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE;
	var sharedNotPendingObject = {
		pending: !1,
		data: null,
		method: null,
		action: null
	};
	var valueStack = [];
	var index = -1;
	function createCursor(defaultValue) {
		return { current: defaultValue };
	}
	function pop(cursor) {
		0 > index || (cursor.current = valueStack[index], valueStack[index] = null, index--);
	}
	function push(cursor, value) {
		index++;
		valueStack[index] = cursor.current;
		cursor.current = value;
	}
	var contextStackCursor = createCursor(null);
	var contextFiberStackCursor = createCursor(null);
	var rootInstanceStackCursor = createCursor(null);
	var hostTransitionProviderCursor = createCursor(null);
	function pushHostContainer(fiber, nextRootInstance) {
		push(rootInstanceStackCursor, nextRootInstance);
		push(contextFiberStackCursor, fiber);
		push(contextStackCursor, null);
		switch (nextRootInstance.nodeType) {
			case 9:
			case 11:
				fiber = (fiber = nextRootInstance.documentElement) ? (fiber = fiber.namespaceURI) ? getOwnHostContext(fiber) : 0 : 0;
				break;
			default: if (fiber = nextRootInstance.tagName, nextRootInstance = nextRootInstance.namespaceURI) nextRootInstance = getOwnHostContext(nextRootInstance), fiber = getChildHostContextProd(nextRootInstance, fiber);
			else switch (fiber) {
				case "svg":
					fiber = 1;
					break;
				case "math":
					fiber = 2;
					break;
				default: fiber = 0;
			}
		}
		pop(contextStackCursor);
		push(contextStackCursor, fiber);
	}
	function popHostContainer() {
		pop(contextStackCursor);
		pop(contextFiberStackCursor);
		pop(rootInstanceStackCursor);
	}
	function pushHostContext(fiber) {
		var stateHook = fiber.memoizedState;
		null !== stateHook && (HostTransitionContext._currentValue = stateHook.memoizedState, push(hostTransitionProviderCursor, fiber));
		stateHook = contextStackCursor.current;
		var JSCompiler_inline_result = getChildHostContextProd(stateHook, fiber.type);
		stateHook !== JSCompiler_inline_result && (push(contextFiberStackCursor, fiber), push(contextStackCursor, JSCompiler_inline_result));
	}
	function popHostContext(fiber) {
		contextFiberStackCursor.current === fiber && (pop(contextStackCursor), pop(contextFiberStackCursor));
		hostTransitionProviderCursor.current === fiber && (pop(hostTransitionProviderCursor), HostTransitionContext._currentValue = sharedNotPendingObject);
	}
	var prefix;
	var suffix;
	function describeBuiltInComponentFrame(name) {
		if (void 0 === prefix) try {
			throw Error();
		} catch (x) {
			var match = x.stack.trim().match(/\n( *(at )?)/);
			prefix = match && match[1] || "";
			suffix = -1 < x.stack.indexOf("\n    at") ? " (<anonymous>)" : -1 < x.stack.indexOf("@") ? "@unknown:0:0" : "";
		}
		return "\n" + prefix + name + suffix;
	}
	var reentry = !1;
	function describeNativeComponentFrame(fn, construct) {
		if (!fn || reentry) return "";
		reentry = !0;
		var previousPrepareStackTrace = Error.prepareStackTrace;
		Error.prepareStackTrace = void 0;
		try {
			var RunInRootFrame = { DetermineComponentFrameRoot: function() {
				try {
					if (construct) {
						var Fake = function() {
							throw Error();
						};
						Object.defineProperty(Fake.prototype, "props", { set: function() {
							throw Error();
						} });
						if ("object" === typeof Reflect && Reflect.construct) {
							try {
								Reflect.construct(Fake, []);
							} catch (x) {
								var control = x;
							}
							Reflect.construct(fn, [], Fake);
						} else {
							try {
								Fake.call();
							} catch (x$1) {
								control = x$1;
							}
							Fake = !1;
							try {
								var prevProps = Object.getOwnPropertyDescriptor(fn.prototype, "props");
								Object.defineProperty(fn.prototype, "props", {
									configurable: !0,
									set: function() {
										throw Error();
									}
								});
								Fake = !0;
								new fn();
							} finally {
								Fake && (void 0 !== prevProps ? Object.defineProperty(fn.prototype, "props", prevProps) : delete fn.prototype.props);
							}
						}
					} else {
						try {
							throw Error();
						} catch (x$2) {
							control = x$2;
						}
						(Fake = fn()) && "function" === typeof Fake.catch && Fake.catch(function() {});
					}
				} catch (sample) {
					if (sample && control && "string" === typeof sample.stack) return [sample.stack, control.stack];
				}
				return [null, null];
			} };
			RunInRootFrame.DetermineComponentFrameRoot.displayName = "DetermineComponentFrameRoot";
			var namePropDescriptor = Object.getOwnPropertyDescriptor(RunInRootFrame.DetermineComponentFrameRoot, "name");
			namePropDescriptor && namePropDescriptor.configurable && Object.defineProperty(RunInRootFrame.DetermineComponentFrameRoot, "name", { value: "DetermineComponentFrameRoot" });
			var _RunInRootFrame$Deter = RunInRootFrame.DetermineComponentFrameRoot(), sampleStack = _RunInRootFrame$Deter[0], controlStack = _RunInRootFrame$Deter[1];
			if (sampleStack && controlStack) {
				var sampleLines = sampleStack.split("\n"), controlLines = controlStack.split("\n");
				for (namePropDescriptor = RunInRootFrame = 0; RunInRootFrame < sampleLines.length && !sampleLines[RunInRootFrame].includes("DetermineComponentFrameRoot");) RunInRootFrame++;
				for (; namePropDescriptor < controlLines.length && !controlLines[namePropDescriptor].includes("DetermineComponentFrameRoot");) namePropDescriptor++;
				if (RunInRootFrame === sampleLines.length || namePropDescriptor === controlLines.length) for (RunInRootFrame = sampleLines.length - 1, namePropDescriptor = controlLines.length - 1; 1 <= RunInRootFrame && 0 <= namePropDescriptor && sampleLines[RunInRootFrame] !== controlLines[namePropDescriptor];) namePropDescriptor--;
				for (; 1 <= RunInRootFrame && 0 <= namePropDescriptor; RunInRootFrame--, namePropDescriptor--) if (sampleLines[RunInRootFrame] !== controlLines[namePropDescriptor]) {
					if (1 !== RunInRootFrame || 1 !== namePropDescriptor) do
						if (RunInRootFrame--, namePropDescriptor--, 0 > namePropDescriptor || sampleLines[RunInRootFrame] !== controlLines[namePropDescriptor]) {
							var frame = "\n" + sampleLines[RunInRootFrame].replace(" at new ", " at ");
							fn.displayName && frame.includes("<anonymous>") && (frame = frame.replace("<anonymous>", fn.displayName));
							return frame;
						}
					while (1 <= RunInRootFrame && 0 <= namePropDescriptor);
					break;
				}
			}
		} finally {
			reentry = !1, Error.prepareStackTrace = previousPrepareStackTrace;
		}
		return (previousPrepareStackTrace = fn ? fn.displayName || fn.name : "") ? describeBuiltInComponentFrame(previousPrepareStackTrace) : "";
	}
	function describeFiber(fiber, childFiber) {
		switch (fiber.tag) {
			case 26:
			case 27:
			case 5: return describeBuiltInComponentFrame(fiber.type);
			case 16: return describeBuiltInComponentFrame("Lazy");
			case 13: return fiber.child !== childFiber && null !== childFiber ? describeBuiltInComponentFrame("Suspense Fallback") : describeBuiltInComponentFrame("Suspense");
			case 19: return describeBuiltInComponentFrame("SuspenseList");
			case 0:
			case 15: return describeNativeComponentFrame(fiber.type, !1);
			case 11: return describeNativeComponentFrame(fiber.type.render, !1);
			case 1: return describeNativeComponentFrame(fiber.type, !0);
			case 31: return describeBuiltInComponentFrame("Activity");
			case 30: return describeBuiltInComponentFrame("ViewTransition");
			default: return "";
		}
	}
	function getStackByFiberInDevAndProd(workInProgress) {
		try {
			var info = "", previous = null;
			do
				info += describeFiber(workInProgress, previous), previous = workInProgress, workInProgress = workInProgress.return;
			while (workInProgress);
			return info;
		} catch (x) {
			return "\nError generating stack: " + x.message + "\n" + x.stack;
		}
	}
	var hasOwnProperty = Object.prototype.hasOwnProperty;
	var scheduleCallback$3 = Scheduler.unstable_scheduleCallback;
	var cancelCallback$1 = Scheduler.unstable_cancelCallback;
	var shouldYield = Scheduler.unstable_shouldYield;
	var requestPaint = Scheduler.unstable_requestPaint;
	var now = Scheduler.unstable_now;
	var getCurrentPriorityLevel = Scheduler.unstable_getCurrentPriorityLevel;
	var ImmediatePriority = Scheduler.unstable_ImmediatePriority;
	var UserBlockingPriority = Scheduler.unstable_UserBlockingPriority;
	var NormalPriority$1 = Scheduler.unstable_NormalPriority;
	var LowPriority = Scheduler.unstable_LowPriority;
	var IdlePriority = Scheduler.unstable_IdlePriority;
	var log$1 = Scheduler.log;
	var unstable_setDisableYieldValue = Scheduler.unstable_setDisableYieldValue;
	var rendererID = null;
	var injectedHook = null;
	function setIsStrictModeForDevtools(newIsStrictMode) {
		"function" === typeof log$1 && unstable_setDisableYieldValue(newIsStrictMode);
		if (injectedHook && "function" === typeof injectedHook.setStrictMode) try {
			injectedHook.setStrictMode(rendererID, newIsStrictMode);
		} catch (err) {}
	}
	var clz32 = Math.clz32 ? Math.clz32 : clz32Fallback;
	var log = Math.log;
	var LN2 = Math.LN2;
	function clz32Fallback(x) {
		x >>>= 0;
		return 0 === x ? 32 : 31 - (log(x) / LN2 | 0) | 0;
	}
	var nextTransitionUpdateLane = 256;
	var nextTransitionDeferredLane = 262144;
	var nextRetryLane = 4194304;
	function getHighestPriorityLanes(lanes) {
		var pendingSyncLanes = lanes & 42;
		if (0 !== pendingSyncLanes) return pendingSyncLanes;
		switch (lanes & -lanes) {
			case 1: return 1;
			case 2: return 2;
			case 4: return 4;
			case 8: return 8;
			case 16: return 16;
			case 32: return 32;
			case 64: return 64;
			case 128: return 128;
			case 256:
			case 512:
			case 1024:
			case 2048:
			case 4096:
			case 8192:
			case 16384:
			case 32768:
			case 65536:
			case 131072: return lanes & -lanes;
			case 262144:
			case 524288:
			case 1048576:
			case 2097152: return lanes & 3932160;
			case 4194304:
			case 8388608:
			case 16777216:
			case 33554432: return lanes & 62914560;
			case 67108864: return 67108864;
			case 0x8000000: return 0x8000000;
			case 268435456: return 268435456;
			case 536870912: return 536870912;
			case 0x40000000: return 0;
			default: return lanes;
		}
	}
	function getNextLanes(root, wipLanes, rootHasPendingCommit) {
		var pendingLanes = root.pendingLanes;
		if (0 === pendingLanes) return 0;
		var nextLanes = 0, suspendedLanes = root.suspendedLanes, pingedLanes = root.pingedLanes;
		root = root.warmLanes;
		var nonIdlePendingLanes = pendingLanes & 0x7ffffff;
		0 !== nonIdlePendingLanes ? (pendingLanes = nonIdlePendingLanes & ~suspendedLanes, 0 !== pendingLanes ? nextLanes = getHighestPriorityLanes(pendingLanes) : (pingedLanes &= nonIdlePendingLanes, 0 !== pingedLanes ? nextLanes = getHighestPriorityLanes(pingedLanes) : rootHasPendingCommit || (rootHasPendingCommit = nonIdlePendingLanes & ~root, 0 !== rootHasPendingCommit && (nextLanes = getHighestPriorityLanes(rootHasPendingCommit))))) : (nonIdlePendingLanes = pendingLanes & ~suspendedLanes, 0 !== nonIdlePendingLanes ? nextLanes = getHighestPriorityLanes(nonIdlePendingLanes) : 0 !== pingedLanes ? nextLanes = getHighestPriorityLanes(pingedLanes) : rootHasPendingCommit || (rootHasPendingCommit = pendingLanes & ~root, 0 !== rootHasPendingCommit && (nextLanes = getHighestPriorityLanes(rootHasPendingCommit))));
		return 0 === nextLanes ? 0 : 0 !== wipLanes && wipLanes !== nextLanes && 0 === (wipLanes & suspendedLanes) && (suspendedLanes = nextLanes & -nextLanes, rootHasPendingCommit = wipLanes & -wipLanes, suspendedLanes >= rootHasPendingCommit || 32 === suspendedLanes && 0 !== (rootHasPendingCommit & 4194048)) ? wipLanes : nextLanes;
	}
	function checkIfRootIsPrerendering(root, renderLanes) {
		return 0 === (root.pendingLanes & ~(root.suspendedLanes & ~root.pingedLanes) & renderLanes);
	}
	function getEntangledLanes(root, renderLanes) {
		0 !== (renderLanes & 8) && (renderLanes |= renderLanes & 32);
		var allEntangledLanes = root.entangledLanes;
		if (0 !== allEntangledLanes) for (root = root.entanglements, allEntangledLanes &= renderLanes; 0 < allEntangledLanes;) {
			var index$4 = 31 - clz32(allEntangledLanes), lane = 1 << index$4;
			renderLanes |= root[index$4];
			allEntangledLanes &= ~lane;
		}
		return renderLanes;
	}
	function computeExpirationTime(lane, currentTime) {
		switch (lane) {
			case 1:
			case 2:
			case 4:
			case 8:
			case 64: return currentTime + 250;
			case 16:
			case 32:
			case 128:
			case 256:
			case 512:
			case 1024:
			case 2048:
			case 4096:
			case 8192:
			case 16384:
			case 32768:
			case 65536:
			case 131072:
			case 262144:
			case 524288:
			case 1048576:
			case 2097152: return currentTime + 5e3;
			case 4194304:
			case 8388608:
			case 16777216:
			case 33554432: return -1;
			case 67108864:
			case 0x8000000:
			case 268435456:
			case 536870912:
			case 0x40000000: return -1;
			default: return -1;
		}
	}
	function claimNextRetryLane() {
		var lane = nextRetryLane;
		nextRetryLane <<= 1;
		0 === (nextRetryLane & 62914560) && (nextRetryLane = 4194304);
		return lane;
	}
	function createLaneMap(initial) {
		for (var laneMap = [], i = 0; 31 > i; i++) laneMap.push(initial);
		return laneMap;
	}
	function markRootUpdated$1(root, updateLane) {
		root.pendingLanes |= updateLane;
		268435456 !== updateLane && (root.suspendedLanes = 0, root.pingedLanes = 0, root.warmLanes = 0);
	}
	function markRootFinished(root, finishedLanes, remainingLanes, spawnedLane, updatedLanes, suspendedRetryLanes) {
		var previouslyPendingLanes = root.pendingLanes;
		root.pendingLanes = remainingLanes;
		root.suspendedLanes = 0;
		root.pingedLanes = 0;
		root.warmLanes = 0;
		root.expiredLanes &= remainingLanes;
		root.entangledLanes &= remainingLanes;
		root.errorRecoveryDisabledLanes &= remainingLanes;
		root.shellSuspendCounter = 0;
		var entanglements = root.entanglements, expirationTimes = root.expirationTimes, hiddenUpdates = root.hiddenUpdates;
		for (remainingLanes = previouslyPendingLanes & ~remainingLanes; 0 < remainingLanes;) {
			var index$7 = 31 - clz32(remainingLanes), lane = 1 << index$7;
			entanglements[index$7] = 0;
			expirationTimes[index$7] = -1;
			var hiddenUpdatesForLane = hiddenUpdates[index$7];
			if (null !== hiddenUpdatesForLane) for (hiddenUpdates[index$7] = null, index$7 = 0; index$7 < hiddenUpdatesForLane.length; index$7++) {
				var update = hiddenUpdatesForLane[index$7];
				null !== update && (update.lane &= -536870913);
			}
			remainingLanes &= ~lane;
		}
		0 !== spawnedLane && markSpawnedDeferredLane(root, spawnedLane, 0);
		0 !== suspendedRetryLanes && 0 === updatedLanes && 0 !== root.tag && (root.suspendedLanes |= suspendedRetryLanes & ~(previouslyPendingLanes & ~finishedLanes));
	}
	function markSpawnedDeferredLane(root, spawnedLane, entangledLanes) {
		root.pendingLanes |= spawnedLane;
		root.suspendedLanes &= ~spawnedLane;
		var spawnedLaneIndex = 31 - clz32(spawnedLane);
		root.entangledLanes |= spawnedLane;
		root.entanglements[spawnedLaneIndex] = root.entanglements[spawnedLaneIndex] | 0x40000000 | entangledLanes & 261930;
	}
	function markRootEntangled(root, entangledLanes) {
		var rootEntangledLanes = root.entangledLanes |= entangledLanes;
		for (root = root.entanglements; rootEntangledLanes;) {
			var index$8 = 31 - clz32(rootEntangledLanes), lane = 1 << index$8;
			lane & entangledLanes | root[index$8] & entangledLanes && (root[index$8] |= entangledLanes);
			rootEntangledLanes &= ~lane;
		}
	}
	function getBumpedLaneForHydration(root, renderLanes) {
		var renderLane = renderLanes & -renderLanes;
		renderLane = 0 !== (renderLane & 42) ? 1 : getBumpedLaneForHydrationByLane(renderLane);
		return 0 !== (renderLane & (root.suspendedLanes | renderLanes)) ? 0 : renderLane;
	}
	function getBumpedLaneForHydrationByLane(lane) {
		switch (lane) {
			case 2:
				lane = 1;
				break;
			case 8:
				lane = 4;
				break;
			case 32:
				lane = 16;
				break;
			case 256:
			case 512:
			case 1024:
			case 2048:
			case 4096:
			case 8192:
			case 16384:
			case 32768:
			case 65536:
			case 131072:
			case 262144:
			case 524288:
			case 1048576:
			case 2097152:
			case 4194304:
			case 8388608:
			case 16777216:
			case 33554432:
				lane = 128;
				break;
			case 268435456:
				lane = 0x8000000;
				break;
			default: lane = 0;
		}
		return lane;
	}
	function lanesToEventPriority(lanes) {
		lanes &= -lanes;
		return 2 < lanes ? 8 < lanes ? 0 !== (lanes & 0x7ffffff) ? 32 : 268435456 : 8 : 2;
	}
	function resolveUpdatePriority() {
		var updatePriority = ReactDOMSharedInternals.p;
		if (0 !== updatePriority) return updatePriority;
		updatePriority = window.event;
		return void 0 === updatePriority ? 32 : getEventPriority(updatePriority.type);
	}
	function runWithPriority(priority, fn) {
		var previousPriority = ReactDOMSharedInternals.p;
		try {
			return ReactDOMSharedInternals.p = priority, fn();
		} finally {
			ReactDOMSharedInternals.p = previousPriority;
		}
	}
	var randomKey = Math.random().toString(36).slice(2);
	var internalInstanceKey = "__reactFiber$" + randomKey;
	var internalPropsKey = "__reactProps$" + randomKey;
	var internalContainerInstanceKey = "__reactContainer$" + randomKey;
	var internalEventHandlersKey = "__reactEvents$" + randomKey;
	var internalEventHandlerListenersKey = "__reactListeners$" + randomKey;
	var internalEventHandlesSetKey = "__reactHandles$" + randomKey;
	var internalRootNodeResourcesKey = "__reactResources$" + randomKey;
	var internalHoistableMarker = "__reactMarker$" + randomKey;
	var internalLoadPendingKey = "__reactLoad$" + randomKey;
	function detachDeletedInstance(node) {
		delete node[internalInstanceKey];
		delete node[internalPropsKey];
		delete node[internalEventHandlerListenersKey];
		delete node[internalEventHandlesSetKey];
	}
	function getClosestInstanceFromNode(targetNode) {
		var targetInst;
		if (targetInst = targetNode[internalInstanceKey]) return targetInst;
		for (var parentNode = targetNode.parentNode; parentNode;) {
			if (targetInst = parentNode[internalContainerInstanceKey] || parentNode[internalInstanceKey]) {
				parentNode = targetInst.alternate;
				if (null !== targetInst.child || null !== parentNode && null !== parentNode.child) for (targetNode = getParentHydrationBoundary(targetNode); null !== targetNode;) {
					if (parentNode = targetNode[internalInstanceKey]) return parentNode;
					targetNode = getParentHydrationBoundary(targetNode);
				}
				return targetInst;
			}
			targetNode = parentNode;
			parentNode = targetNode.parentNode;
		}
		return null;
	}
	function getInstanceFromNode(node) {
		if (node = node[internalInstanceKey] || node[internalContainerInstanceKey]) {
			var tag = node.tag;
			if (5 === tag || 6 === tag || 13 === tag || 31 === tag || 26 === tag || 27 === tag || 3 === tag) return node;
		}
		return null;
	}
	function getNodeFromInstance(inst) {
		var tag = inst.tag;
		if (5 === tag || 26 === tag || 27 === tag || 6 === tag) return inst.stateNode;
		throw Error(formatProdErrorMessage(33));
	}
	function getResourcesFromRoot(root) {
		var resources = root[internalRootNodeResourcesKey];
		resources || (resources = root[internalRootNodeResourcesKey] = {
			hoistableStyles: /* @__PURE__ */ new Map(),
			hoistableScripts: /* @__PURE__ */ new Map()
		});
		return resources;
	}
	function markNodeAsHoistable(node) {
		node[internalHoistableMarker] = !0;
	}
	function clearPendingLoadOnNode(node) {
		node[internalLoadPendingKey] = void 0;
	}
	var allNativeEvents = /* @__PURE__ */ new Set();
	var registrationNameDependencies = {};
	function registerTwoPhaseEvent(registrationName, dependencies) {
		registerDirectEvent(registrationName, dependencies);
		registerDirectEvent(registrationName + "Capture", dependencies);
	}
	function registerDirectEvent(registrationName, dependencies) {
		registrationNameDependencies[registrationName] = dependencies;
		for (registrationName = 0; registrationName < dependencies.length; registrationName++) allNativeEvents.add(dependencies[registrationName]);
	}
	var VALID_ATTRIBUTE_NAME_REGEX = RegExp("^[:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD][:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD\\-.0-9\\u00B7\\u0300-\\u036F\\u203F-\\u2040]*$");
	var illegalAttributeNameCache = {};
	var validatedAttributeNameCache = {};
	function isAttributeNameSafe(attributeName) {
		if (hasOwnProperty.call(validatedAttributeNameCache, attributeName)) return !0;
		if (hasOwnProperty.call(illegalAttributeNameCache, attributeName)) return !1;
		if (VALID_ATTRIBUTE_NAME_REGEX.test(attributeName)) return validatedAttributeNameCache[attributeName] = !0;
		illegalAttributeNameCache[attributeName] = !0;
		return !1;
	}
	var viewTransitionMutationContext = !1;
	function pushMutationContext() {
		var prev = viewTransitionMutationContext;
		viewTransitionMutationContext = !1;
		return prev;
	}
	function setValueForAttribute(node, name, value) {
		if (isAttributeNameSafe(name)) if (null === value) node.removeAttribute(name);
		else {
			switch (typeof value) {
				case "undefined":
				case "function":
				case "symbol":
					node.removeAttribute(name);
					return;
				case "boolean":
					var prefix$10 = name.toLowerCase().slice(0, 5);
					if ("data-" !== prefix$10 && "aria-" !== prefix$10) {
						node.removeAttribute(name);
						return;
					}
			}
			node.setAttribute(name, value);
		}
	}
	function setValueForKnownAttribute(node, name, value) {
		if (null === value) node.removeAttribute(name);
		else {
			switch (typeof value) {
				case "undefined":
				case "function":
				case "symbol":
				case "boolean":
					node.removeAttribute(name);
					return;
			}
			node.setAttribute(name, value);
		}
	}
	function setValueForNamespacedAttribute(node, namespace, name, value) {
		if (null === value) node.removeAttribute(name);
		else {
			switch (typeof value) {
				case "undefined":
				case "function":
				case "symbol":
				case "boolean":
					node.removeAttribute(name);
					return;
			}
			node.setAttributeNS(namespace, name, value);
		}
	}
	function getToStringValue(value) {
		switch (typeof value) {
			case "bigint":
			case "boolean":
			case "number":
			case "string":
			case "undefined": return value;
			case "object": return value;
			default: return "";
		}
	}
	function isCheckable(elem) {
		var type = elem.type;
		return (elem = elem.nodeName) && "input" === elem.toLowerCase() && ("checkbox" === type || "radio" === type);
	}
	function trackValueOnNode(node, valueField, currentValue) {
		var descriptor = Object.getOwnPropertyDescriptor(node.constructor.prototype, valueField);
		if (!node.hasOwnProperty(valueField) && "undefined" !== typeof descriptor && "function" === typeof descriptor.get && "function" === typeof descriptor.set) {
			var get = descriptor.get, set = descriptor.set;
			Object.defineProperty(node, valueField, {
				configurable: !0,
				get: function() {
					return get.call(this);
				},
				set: function(value) {
					currentValue = "" + value;
					set.call(this, value);
				}
			});
			Object.defineProperty(node, valueField, { enumerable: descriptor.enumerable });
			return {
				getValue: function() {
					return currentValue;
				},
				setValue: function(value) {
					currentValue = "" + value;
				},
				stopTracking: function() {
					node._valueTracker = null;
					delete node[valueField];
				}
			};
		}
	}
	function track(node) {
		if (!node._valueTracker) {
			var valueField = isCheckable(node) ? "checked" : "value";
			node._valueTracker = trackValueOnNode(node, valueField, "" + node[valueField]);
		}
	}
	function updateValueIfChanged(node) {
		if (!node) return !1;
		var tracker = node._valueTracker;
		if (!tracker) return !0;
		var lastValue = tracker.getValue();
		var value = "";
		node && (value = isCheckable(node) ? node.checked ? "true" : "false" : node.value);
		node = value;
		return node !== lastValue ? (tracker.setValue(node), !0) : !1;
	}
	var escapeSelectorAttributeValueInsideDoubleQuotesRegex = /[\n"\\]/g;
	function escapeSelectorAttributeValueInsideDoubleQuotes(value) {
		return value.replace(escapeSelectorAttributeValueInsideDoubleQuotesRegex, function(ch) {
			return "\\" + ch.charCodeAt(0).toString(16) + " ";
		});
	}
	function updateInput(element, value, defaultValue, lastDefaultValue, checked, defaultChecked, type, name) {
		element.name = "";
		null != type && "function" !== typeof type && "symbol" !== typeof type && "boolean" !== typeof type ? element.type = type : element.removeAttribute("type");
		if (null != value) if ("number" === type) {
			if (0 === value && "" === element.value || element.value != value) element.value = "" + getToStringValue(value);
		} else element.value !== "" + getToStringValue(value) && (element.value = "" + getToStringValue(value));
		else "submit" !== type && "reset" !== type || element.removeAttribute("value");
		null != value ? "number" === type && element.value == value ? setDefaultValue(element, getToStringValue(element.value)) : setDefaultValue(element, getToStringValue(value)) : null != defaultValue ? setDefaultValue(element, getToStringValue(defaultValue)) : null != lastDefaultValue && element.removeAttribute("value");
		null == checked && null != defaultChecked && (element.defaultChecked = !!defaultChecked);
		null != checked && (element.checked = checked && "function" !== typeof checked && "symbol" !== typeof checked);
		null != name && "function" !== typeof name && "symbol" !== typeof name && "boolean" !== typeof name ? element.name = "" + getToStringValue(name) : element.removeAttribute("name");
	}
	function initInput(element, value, defaultValue, checked, defaultChecked, type, name, isHydrating) {
		null != type && "function" !== typeof type && "symbol" !== typeof type && "boolean" !== typeof type && (element.type = type);
		if (null != value || null != defaultValue) {
			if (!("submit" !== type && "reset" !== type || void 0 !== value && null !== value)) {
				track(element);
				return;
			}
			defaultValue = null != defaultValue ? "" + getToStringValue(defaultValue) : "";
			value = null != value ? "" + getToStringValue(value) : defaultValue;
			isHydrating || value === element.value || (element.value = value);
			element.defaultValue = value;
		}
		checked = null != checked ? checked : defaultChecked;
		checked = "function" !== typeof checked && "symbol" !== typeof checked && !!checked;
		element.checked = isHydrating ? element.checked : !!checked;
		element.defaultChecked = !!checked;
		null != name && "function" !== typeof name && "symbol" !== typeof name && "boolean" !== typeof name && (element.name = name);
		track(element);
	}
	function setDefaultValue(node, value) {
		node.defaultValue !== "" + value && (node.defaultValue = "" + value);
	}
	function updateOptions(node, multiple, propValue, setDefaultSelected) {
		node = node.options;
		if (multiple) {
			multiple = {};
			for (var i = 0; i < propValue.length; i++) multiple["$" + propValue[i]] = !0;
			for (propValue = 0; propValue < node.length; propValue++) i = multiple.hasOwnProperty("$" + node[propValue].value), node[propValue].selected !== i && (node[propValue].selected = i), i && setDefaultSelected && (node[propValue].defaultSelected = !0);
		} else {
			propValue = "" + getToStringValue(propValue);
			multiple = null;
			for (i = 0; i < node.length; i++) {
				if (node[i].value === propValue) {
					node[i].selected = !0;
					setDefaultSelected && (node[i].defaultSelected = !0);
					return;
				}
				null !== multiple || node[i].disabled || (multiple = node[i]);
			}
			null !== multiple && (multiple.selected = !0);
		}
	}
	function updateTextarea(element, value, defaultValue) {
		if (null != value && (value = "" + getToStringValue(value), value !== element.value && (element.value = value), null == defaultValue)) {
			element.defaultValue !== value && (element.defaultValue = value);
			return;
		}
		element.defaultValue = null != defaultValue ? "" + getToStringValue(defaultValue) : "";
	}
	function initTextarea(element, value, defaultValue, children) {
		if (null == value) {
			if (null != children) {
				if (null != defaultValue) throw Error(formatProdErrorMessage(92));
				if (isArrayImpl(children)) {
					if (1 < children.length) throw Error(formatProdErrorMessage(93));
					children = children[0];
				}
				defaultValue = children;
			}
			defaultValue ??= "";
			value = defaultValue;
		}
		defaultValue = getToStringValue(value);
		element.defaultValue = defaultValue;
		children = element.textContent;
		children === defaultValue && "" !== children && null !== children && (element.value = children);
		track(element);
	}
	function setTextContent(node, text) {
		if (text) {
			var firstChild = node.firstChild;
			if (firstChild && firstChild === node.lastChild && 3 === firstChild.nodeType) {
				firstChild.nodeValue = text;
				return;
			}
		}
		node.textContent = text;
	}
	var unitlessNumbers = new Set("animationIterationCount aspectRatio borderImageOutset borderImageSlice borderImageWidth boxFlex boxFlexGroup boxOrdinalGroup columnCount columns flex flexGrow flexPositive flexShrink flexNegative flexOrder gridArea gridRow gridRowEnd gridRowSpan gridRowStart gridColumn gridColumnEnd gridColumnSpan gridColumnStart fontWeight lineClamp lineHeight opacity order orphans scale tabSize widows zIndex zoom fillOpacity floodOpacity stopOpacity strokeDasharray strokeDashoffset strokeMiterlimit strokeOpacity strokeWidth MozAnimationIterationCount MozBoxFlex MozBoxFlexGroup MozLineClamp msAnimationIterationCount msFlex msZoom msFlexGrow msFlexNegative msFlexOrder msFlexPositive msFlexShrink msGridColumn msGridColumnSpan msGridRow msGridRowSpan WebkitAnimationIterationCount WebkitBoxFlex WebKitBoxFlexGroup WebkitBoxOrdinalGroup WebkitColumnCount WebkitColumns WebkitFlex WebkitFlexGrow WebkitFlexPositive WebkitFlexShrink WebkitLineClamp".split(" "));
	function setValueForStyle(style, styleName, value) {
		var isCustomProperty = 0 === styleName.indexOf("--");
		null == value || "boolean" === typeof value || "" === value ? isCustomProperty ? style.setProperty(styleName, "") : "float" === styleName ? style.cssFloat = "" : style[styleName] = "" : isCustomProperty ? style.setProperty(styleName, value) : "number" !== typeof value || 0 === value || unitlessNumbers.has(styleName) ? "float" === styleName ? style.cssFloat = value : style[styleName] = ("" + value).trim() : style[styleName] = value + "px";
	}
	function setValueForStyles(node, styles, prevStyles) {
		if (null != styles && "object" !== typeof styles) throw Error(formatProdErrorMessage(62));
		node = node.style;
		if (null != prevStyles) {
			for (var styleName in prevStyles) !prevStyles.hasOwnProperty(styleName) || null != styles && styles.hasOwnProperty(styleName) || (0 === styleName.indexOf("--") ? node.setProperty(styleName, "") : "float" === styleName ? node.cssFloat = "" : node[styleName] = "", viewTransitionMutationContext = !0);
			for (var styleName$16 in styles) styleName = styles[styleName$16], styles.hasOwnProperty(styleName$16) && prevStyles[styleName$16] !== styleName && (setValueForStyle(node, styleName$16, styleName), viewTransitionMutationContext = !0);
		} else for (var styleName$17 in styles) styles.hasOwnProperty(styleName$17) && setValueForStyle(node, styleName$17, styles[styleName$17]);
	}
	function isCustomElement(tagName) {
		if (-1 === tagName.indexOf("-")) return !1;
		switch (tagName) {
			case "annotation-xml":
			case "color-profile":
			case "font-face":
			case "font-face-src":
			case "font-face-uri":
			case "font-face-format":
			case "font-face-name":
			case "missing-glyph": return !1;
			default: return !0;
		}
	}
	var aliases = /* @__PURE__ */ new Map([
		["acceptCharset", "accept-charset"],
		["htmlFor", "for"],
		["httpEquiv", "http-equiv"],
		["crossOrigin", "crossorigin"],
		["accentHeight", "accent-height"],
		["alignmentBaseline", "alignment-baseline"],
		["arabicForm", "arabic-form"],
		["baselineShift", "baseline-shift"],
		["capHeight", "cap-height"],
		["clipPath", "clip-path"],
		["clipRule", "clip-rule"],
		["colorInterpolation", "color-interpolation"],
		["colorInterpolationFilters", "color-interpolation-filters"],
		["colorProfile", "color-profile"],
		["colorRendering", "color-rendering"],
		["dominantBaseline", "dominant-baseline"],
		["enableBackground", "enable-background"],
		["fillOpacity", "fill-opacity"],
		["fillRule", "fill-rule"],
		["floodColor", "flood-color"],
		["floodOpacity", "flood-opacity"],
		["fontFamily", "font-family"],
		["fontSize", "font-size"],
		["fontSizeAdjust", "font-size-adjust"],
		["fontStretch", "font-stretch"],
		["fontStyle", "font-style"],
		["fontVariant", "font-variant"],
		["fontWeight", "font-weight"],
		["glyphName", "glyph-name"],
		["glyphOrientationHorizontal", "glyph-orientation-horizontal"],
		["glyphOrientationVertical", "glyph-orientation-vertical"],
		["horizAdvX", "horiz-adv-x"],
		["horizOriginX", "horiz-origin-x"],
		["imageRendering", "image-rendering"],
		["letterSpacing", "letter-spacing"],
		["lightingColor", "lighting-color"],
		["markerEnd", "marker-end"],
		["markerMid", "marker-mid"],
		["markerStart", "marker-start"],
		["maskType", "mask-type"],
		["overlinePosition", "overline-position"],
		["overlineThickness", "overline-thickness"],
		["paintOrder", "paint-order"],
		["panose-1", "panose-1"],
		["pointerEvents", "pointer-events"],
		["renderingIntent", "rendering-intent"],
		["shapeRendering", "shape-rendering"],
		["stopColor", "stop-color"],
		["stopOpacity", "stop-opacity"],
		["strikethroughPosition", "strikethrough-position"],
		["strikethroughThickness", "strikethrough-thickness"],
		["strokeDasharray", "stroke-dasharray"],
		["strokeDashoffset", "stroke-dashoffset"],
		["strokeLinecap", "stroke-linecap"],
		["strokeLinejoin", "stroke-linejoin"],
		["strokeMiterlimit", "stroke-miterlimit"],
		["strokeOpacity", "stroke-opacity"],
		["strokeWidth", "stroke-width"],
		["textAnchor", "text-anchor"],
		["textDecoration", "text-decoration"],
		["textRendering", "text-rendering"],
		["transformOrigin", "transform-origin"],
		["underlinePosition", "underline-position"],
		["underlineThickness", "underline-thickness"],
		["unicodeBidi", "unicode-bidi"],
		["unicodeRange", "unicode-range"],
		["unitsPerEm", "units-per-em"],
		["vAlphabetic", "v-alphabetic"],
		["vHanging", "v-hanging"],
		["vIdeographic", "v-ideographic"],
		["vMathematical", "v-mathematical"],
		["vectorEffect", "vector-effect"],
		["vertAdvY", "vert-adv-y"],
		["vertOriginX", "vert-origin-x"],
		["vertOriginY", "vert-origin-y"],
		["wordSpacing", "word-spacing"],
		["writingMode", "writing-mode"],
		["xmlnsXlink", "xmlns:xlink"],
		["xHeight", "x-height"]
	]);
	var isJavaScriptProtocol = /^[\u0000-\u001F ]*j[\r\n\t]*a[\r\n\t]*v[\r\n\t]*a[\r\n\t]*s[\r\n\t]*c[\r\n\t]*r[\r\n\t]*i[\r\n\t]*p[\r\n\t]*t[\r\n\t]*:/i;
	function sanitizeURL(url) {
		return isJavaScriptProtocol.test("" + url) ? "javascript:throw new Error('React has blocked a javascript: URL as a security precaution.')" : url;
	}
	function noop$1() {}
	var currentReplayingEvent = null;
	function getEventTarget(nativeEvent) {
		nativeEvent = nativeEvent.target || nativeEvent.srcElement || window;
		nativeEvent.correspondingUseElement && (nativeEvent = nativeEvent.correspondingUseElement);
		return 3 === nativeEvent.nodeType ? nativeEvent.parentNode : nativeEvent;
	}
	var restoreTarget = null;
	var restoreQueue = null;
	function restoreStateOfTarget(target) {
		var internalInstance = getInstanceFromNode(target);
		if (internalInstance && (target = internalInstance.stateNode)) {
			var props = target[internalPropsKey] || null;
			a: switch (target = internalInstance.stateNode, internalInstance.type) {
				case "input":
					updateInput(target, props.value, props.defaultValue, props.defaultValue, props.checked, props.defaultChecked, props.type, props.name);
					internalInstance = props.name;
					if ("radio" === props.type && null != internalInstance) {
						for (props = target; props.parentNode;) props = props.parentNode;
						props = props.querySelectorAll("input[name=\"" + escapeSelectorAttributeValueInsideDoubleQuotes("" + internalInstance) + "\"][type=\"radio\"]");
						for (internalInstance = 0; internalInstance < props.length; internalInstance++) {
							var otherNode = props[internalInstance];
							if (otherNode !== target && otherNode.form === target.form) {
								var otherProps = otherNode[internalPropsKey] || null;
								if (!otherProps) throw Error(formatProdErrorMessage(90));
								updateInput(otherNode, otherProps.value, otherProps.defaultValue, otherProps.defaultValue, otherProps.checked, otherProps.defaultChecked, otherProps.type, otherProps.name);
							}
						}
						for (internalInstance = 0; internalInstance < props.length; internalInstance++) otherNode = props[internalInstance], otherNode.form === target.form && updateValueIfChanged(otherNode);
					}
					break a;
				case "textarea":
					updateTextarea(target, props.value, props.defaultValue);
					break a;
				case "select": internalInstance = props.value, null != internalInstance && updateOptions(target, !!props.multiple, internalInstance, !1);
			}
		}
	}
	var isInsideEventHandler = !1;
	function batchedUpdates$1(fn, a, b) {
		if (isInsideEventHandler) return fn(a, b);
		isInsideEventHandler = !0;
		try {
			return fn(a);
		} finally {
			if (isInsideEventHandler = !1, null !== restoreTarget || null !== restoreQueue) {
				if (flushSyncWork$1(), restoreTarget && (a = restoreTarget, fn = restoreQueue, restoreQueue = restoreTarget = null, restoreStateOfTarget(a), fn)) for (a = 0; a < fn.length; a++) restoreStateOfTarget(fn[a]);
			}
		}
	}
	function getListener(inst, registrationName) {
		var stateNode = inst.stateNode;
		if (null === stateNode) return null;
		var props = stateNode[internalPropsKey] || null;
		if (null === props) return null;
		stateNode = props[registrationName];
		a: switch (registrationName) {
			case "onClick":
			case "onClickCapture":
			case "onDoubleClick":
			case "onDoubleClickCapture":
			case "onMouseDown":
			case "onMouseDownCapture":
			case "onMouseMove":
			case "onMouseMoveCapture":
			case "onMouseUp":
			case "onMouseUpCapture":
			case "onMouseEnter":
				(props = !props.disabled) || (inst = inst.type, props = !("button" === inst || "input" === inst || "select" === inst || "textarea" === inst));
				inst = !props;
				break a;
			default: inst = !1;
		}
		if (inst) return null;
		if (stateNode && "function" !== typeof stateNode) throw Error(formatProdErrorMessage(231, registrationName, typeof stateNode));
		return stateNode;
	}
	var canUseDOM = !("undefined" === typeof window || "undefined" === typeof window.document || "undefined" === typeof window.document.createElement);
	var passiveBrowserEventsSupported = !1;
	if (canUseDOM) try {
		var options = {};
		Object.defineProperty(options, "passive", { get: function() {
			passiveBrowserEventsSupported = !0;
		} });
		window.addEventListener("test", options, options);
		window.removeEventListener("test", options, options);
	} catch (e) {
		passiveBrowserEventsSupported = !1;
	}
	var root = null;
	var startText = null;
	var fallbackText = null;
	function getData() {
		if (fallbackText) return fallbackText;
		var start, startValue = startText, startLength = startValue.length, end, endValue = "value" in root ? root.value : root.textContent, endLength = endValue.length;
		for (start = 0; start < startLength && startValue[start] === endValue[start]; start++);
		var minEnd = startLength - start;
		for (end = 1; end <= minEnd && startValue[startLength - end] === endValue[endLength - end]; end++);
		return fallbackText = endValue.slice(start, 1 < end ? 1 - end : void 0);
	}
	function getEventCharCode(nativeEvent) {
		var keyCode = nativeEvent.keyCode;
		"charCode" in nativeEvent ? (nativeEvent = nativeEvent.charCode, 0 === nativeEvent && 13 === keyCode && (nativeEvent = 13)) : nativeEvent = keyCode;
		10 === nativeEvent && (nativeEvent = 13);
		return 32 <= nativeEvent || 13 === nativeEvent ? nativeEvent : 0;
	}
	function functionThatReturnsTrue() {
		return !0;
	}
	function functionThatReturnsFalse() {
		return !1;
	}
	function createSyntheticEvent(Interface) {
		function SyntheticBaseEvent(reactName, reactEventType, targetInst, nativeEvent, nativeEventTarget) {
			this._reactName = reactName;
			this._targetInst = targetInst;
			this.type = reactEventType;
			this.nativeEvent = nativeEvent;
			this.target = nativeEventTarget;
			this.currentTarget = null;
			for (var propName in Interface) Interface.hasOwnProperty(propName) && (reactName = Interface[propName], this[propName] = reactName ? reactName(nativeEvent) : nativeEvent[propName]);
			this.isDefaultPrevented = (null != nativeEvent.defaultPrevented ? nativeEvent.defaultPrevented : !1 === nativeEvent.returnValue) ? functionThatReturnsTrue : functionThatReturnsFalse;
			this.isPropagationStopped = functionThatReturnsFalse;
			return this;
		}
		assign(SyntheticBaseEvent.prototype, {
			preventDefault: function() {
				this.defaultPrevented = !0;
				var event = this.nativeEvent;
				event && (event.preventDefault ? event.preventDefault() : "unknown" !== typeof event.returnValue && (event.returnValue = !1), this.isDefaultPrevented = functionThatReturnsTrue);
			},
			stopPropagation: function() {
				var event = this.nativeEvent;
				event && (event.stopPropagation ? event.stopPropagation() : "unknown" !== typeof event.cancelBubble && (event.cancelBubble = !0), this.isPropagationStopped = functionThatReturnsTrue);
			},
			persist: function() {},
			isPersistent: functionThatReturnsTrue
		});
		return SyntheticBaseEvent;
	}
	var EventInterface = {
		eventPhase: 0,
		bubbles: 0,
		cancelable: 0,
		timeStamp: function(event) {
			return event.timeStamp || Date.now();
		},
		defaultPrevented: 0,
		isTrusted: 0
	};
	var SyntheticEvent = createSyntheticEvent(EventInterface);
	var UIEventInterface = assign({}, EventInterface, {
		view: 0,
		detail: 0
	});
	var SyntheticUIEvent = createSyntheticEvent(UIEventInterface);
	var lastMovementX;
	var lastMovementY;
	var lastMouseEvent;
	var MouseEventInterface = assign({}, UIEventInterface, {
		screenX: 0,
		screenY: 0,
		clientX: 0,
		clientY: 0,
		pageX: 0,
		pageY: 0,
		ctrlKey: 0,
		shiftKey: 0,
		altKey: 0,
		metaKey: 0,
		getModifierState: getEventModifierState,
		button: 0,
		buttons: 0,
		relatedTarget: function(event) {
			return void 0 === event.relatedTarget ? event.fromElement === event.srcElement ? event.toElement : event.fromElement : event.relatedTarget;
		},
		movementX: function(event) {
			if ("movementX" in event) return event.movementX;
			event !== lastMouseEvent && (lastMouseEvent && "mousemove" === event.type ? (lastMovementX = event.screenX - lastMouseEvent.screenX, lastMovementY = event.screenY - lastMouseEvent.screenY) : lastMovementY = lastMovementX = 0, lastMouseEvent = event);
			return lastMovementX;
		},
		movementY: function(event) {
			return "movementY" in event ? event.movementY : lastMovementY;
		}
	});
	var SyntheticMouseEvent = createSyntheticEvent(MouseEventInterface);
	var SyntheticDragEvent = createSyntheticEvent(assign({}, MouseEventInterface, { dataTransfer: 0 }));
	var SyntheticFocusEvent = createSyntheticEvent(assign({}, UIEventInterface, { relatedTarget: 0 }));
	var SyntheticAnimationEvent = createSyntheticEvent(assign({}, EventInterface, {
		animationName: 0,
		elapsedTime: 0,
		pseudoElement: 0
	}));
	var SyntheticClipboardEvent = createSyntheticEvent(assign({}, EventInterface, { clipboardData: function(event) {
		return "clipboardData" in event ? event.clipboardData : window.clipboardData;
	} }));
	var SyntheticCompositionEvent = createSyntheticEvent(assign({}, EventInterface, { data: 0 }));
	var normalizeKey = {
		Esc: "Escape",
		Spacebar: " ",
		Left: "ArrowLeft",
		Up: "ArrowUp",
		Right: "ArrowRight",
		Down: "ArrowDown",
		Del: "Delete",
		Win: "OS",
		Menu: "ContextMenu",
		Apps: "ContextMenu",
		Scroll: "ScrollLock",
		MozPrintableKey: "Unidentified"
	};
	var translateToKey = {
		8: "Backspace",
		9: "Tab",
		12: "Clear",
		13: "Enter",
		16: "Shift",
		17: "Control",
		18: "Alt",
		19: "Pause",
		20: "CapsLock",
		27: "Escape",
		32: " ",
		33: "PageUp",
		34: "PageDown",
		35: "End",
		36: "Home",
		37: "ArrowLeft",
		38: "ArrowUp",
		39: "ArrowRight",
		40: "ArrowDown",
		45: "Insert",
		46: "Delete",
		112: "F1",
		113: "F2",
		114: "F3",
		115: "F4",
		116: "F5",
		117: "F6",
		118: "F7",
		119: "F8",
		120: "F9",
		121: "F10",
		122: "F11",
		123: "F12",
		144: "NumLock",
		145: "ScrollLock",
		224: "Meta"
	};
	var modifierKeyToProp = {
		Alt: "altKey",
		Control: "ctrlKey",
		Meta: "metaKey",
		Shift: "shiftKey"
	};
	function modifierStateGetter(keyArg) {
		var nativeEvent = this.nativeEvent;
		return nativeEvent.getModifierState ? nativeEvent.getModifierState(keyArg) : (keyArg = modifierKeyToProp[keyArg]) ? !!nativeEvent[keyArg] : !1;
	}
	function getEventModifierState() {
		return modifierStateGetter;
	}
	var SyntheticKeyboardEvent = createSyntheticEvent(assign({}, UIEventInterface, {
		key: function(nativeEvent) {
			if (nativeEvent.key) {
				var key = normalizeKey[nativeEvent.key] || nativeEvent.key;
				if ("Unidentified" !== key) return key;
			}
			return "keypress" === nativeEvent.type ? (nativeEvent = getEventCharCode(nativeEvent), 13 === nativeEvent ? "Enter" : String.fromCharCode(nativeEvent)) : "keydown" === nativeEvent.type || "keyup" === nativeEvent.type ? translateToKey[nativeEvent.keyCode] || "Unidentified" : "";
		},
		code: 0,
		location: 0,
		ctrlKey: 0,
		shiftKey: 0,
		altKey: 0,
		metaKey: 0,
		repeat: 0,
		locale: 0,
		getModifierState: getEventModifierState,
		charCode: function(event) {
			return "keypress" === event.type ? getEventCharCode(event) : 0;
		},
		keyCode: function(event) {
			return "keydown" === event.type || "keyup" === event.type ? event.keyCode : 0;
		},
		which: function(event) {
			return "keypress" === event.type ? getEventCharCode(event) : "keydown" === event.type || "keyup" === event.type ? event.keyCode : 0;
		}
	}));
	var SyntheticPointerEvent = createSyntheticEvent(assign({}, MouseEventInterface, {
		pointerId: 0,
		width: 0,
		height: 0,
		pressure: 0,
		tangentialPressure: 0,
		tiltX: 0,
		tiltY: 0,
		twist: 0,
		pointerType: 0,
		isPrimary: 0
	}));
	var SyntheticSubmitEvent = createSyntheticEvent(assign({}, EventInterface, { submitter: 0 }));
	var SyntheticTouchEvent = createSyntheticEvent(assign({}, UIEventInterface, {
		touches: 0,
		targetTouches: 0,
		changedTouches: 0,
		altKey: 0,
		metaKey: 0,
		ctrlKey: 0,
		shiftKey: 0,
		getModifierState: getEventModifierState
	}));
	var SyntheticTransitionEvent = createSyntheticEvent(assign({}, EventInterface, {
		propertyName: 0,
		elapsedTime: 0,
		pseudoElement: 0
	}));
	var SyntheticWheelEvent = createSyntheticEvent(assign({}, MouseEventInterface, {
		deltaX: function(event) {
			return "deltaX" in event ? event.deltaX : "wheelDeltaX" in event ? -event.wheelDeltaX : 0;
		},
		deltaY: function(event) {
			return "deltaY" in event ? event.deltaY : "wheelDeltaY" in event ? -event.wheelDeltaY : "wheelDelta" in event ? -event.wheelDelta : 0;
		},
		deltaZ: 0,
		deltaMode: 0
	}));
	var SyntheticToggleEvent = createSyntheticEvent(assign({}, EventInterface, {
		newState: 0,
		oldState: 0,
		source: 0
	}));
	var END_KEYCODES = [
		9,
		13,
		27,
		32
	];
	var canUseCompositionEvent = canUseDOM && "CompositionEvent" in window;
	var documentMode = null;
	canUseDOM && "documentMode" in document && (documentMode = document.documentMode);
	var canUseTextInputEvent = canUseDOM && "TextEvent" in window && !documentMode;
	var useFallbackCompositionData = canUseDOM && (!canUseCompositionEvent || documentMode && 8 < documentMode && 11 >= documentMode);
	var SPACEBAR_CHAR = String.fromCharCode(32);
	var hasSpaceKeypress = !1;
	function isFallbackCompositionEnd(domEventName, nativeEvent) {
		switch (domEventName) {
			case "keyup": return -1 !== END_KEYCODES.indexOf(nativeEvent.keyCode);
			case "keydown": return 229 !== nativeEvent.keyCode;
			case "keypress":
			case "mousedown":
			case "focusout": return !0;
			default: return !1;
		}
	}
	function getDataFromCustomEvent(nativeEvent) {
		nativeEvent = nativeEvent.detail;
		return "object" === typeof nativeEvent && "data" in nativeEvent ? nativeEvent.data : null;
	}
	var isComposing = !1;
	function getNativeBeforeInputChars(domEventName, nativeEvent) {
		switch (domEventName) {
			case "compositionend": return getDataFromCustomEvent(nativeEvent);
			case "keypress":
				if (32 !== nativeEvent.which) return null;
				hasSpaceKeypress = !0;
				return SPACEBAR_CHAR;
			case "textInput": return domEventName = nativeEvent.data, domEventName === SPACEBAR_CHAR && hasSpaceKeypress ? null : domEventName;
			default: return null;
		}
	}
	function getFallbackBeforeInputChars(domEventName, nativeEvent) {
		if (isComposing) return "compositionend" === domEventName || !canUseCompositionEvent && isFallbackCompositionEnd(domEventName, nativeEvent) ? (domEventName = getData(), fallbackText = startText = root = null, isComposing = !1, domEventName) : null;
		switch (domEventName) {
			case "paste": return null;
			case "keypress":
				if (!(nativeEvent.ctrlKey || nativeEvent.altKey || nativeEvent.metaKey) || nativeEvent.ctrlKey && nativeEvent.altKey) {
					if (nativeEvent.char && 1 < nativeEvent.char.length) return nativeEvent.char;
					if (nativeEvent.which) return String.fromCharCode(nativeEvent.which);
				}
				return null;
			case "compositionend": return useFallbackCompositionData && "ko" !== nativeEvent.locale ? null : nativeEvent.data;
			default: return null;
		}
	}
	var supportedInputTypes = {
		color: !0,
		date: !0,
		datetime: !0,
		"datetime-local": !0,
		email: !0,
		month: !0,
		number: !0,
		password: !0,
		range: !0,
		search: !0,
		tel: !0,
		text: !0,
		time: !0,
		url: !0,
		week: !0
	};
	function isTextInputElement(elem) {
		var nodeName = elem && elem.nodeName && elem.nodeName.toLowerCase();
		return "input" === nodeName ? !!supportedInputTypes[elem.type] : "textarea" === nodeName ? !0 : !1;
	}
	function createAndAccumulateChangeEvent(dispatchQueue, inst, nativeEvent, target) {
		restoreTarget ? restoreQueue ? restoreQueue.push(target) : restoreQueue = [target] : restoreTarget = target;
		inst = accumulateTwoPhaseListeners(inst, "onChange");
		0 < inst.length && (nativeEvent = new SyntheticEvent("onChange", "change", null, nativeEvent, target), dispatchQueue.push({
			event: nativeEvent,
			listeners: inst
		}));
	}
	var activeElement$1 = null;
	var activeElementInst$1 = null;
	function runEventInBatch(dispatchQueue) {
		processDispatchQueue(dispatchQueue, 0);
	}
	function getInstIfValueChanged(targetInst) {
		if (updateValueIfChanged(getNodeFromInstance(targetInst))) return targetInst;
	}
	function getTargetInstForChangeEvent(domEventName, targetInst) {
		if ("change" === domEventName) return targetInst;
	}
	var isInputEventSupported = !1;
	if (canUseDOM) {
		var JSCompiler_inline_result$jscomp$318;
		if (canUseDOM) {
			var isSupported$jscomp$inline_474 = "oninput" in document;
			if (!isSupported$jscomp$inline_474) {
				var element$jscomp$inline_475 = document.createElement("div");
				element$jscomp$inline_475.setAttribute("oninput", "return;");
				isSupported$jscomp$inline_474 = "function" === typeof element$jscomp$inline_475.oninput;
			}
			JSCompiler_inline_result$jscomp$318 = isSupported$jscomp$inline_474;
		} else JSCompiler_inline_result$jscomp$318 = !1;
		isInputEventSupported = JSCompiler_inline_result$jscomp$318 && (!document.documentMode || 9 < document.documentMode);
	}
	function stopWatchingForValueChange() {
		activeElement$1 && (activeElement$1.detachEvent("onpropertychange", handlePropertyChange), activeElementInst$1 = activeElement$1 = null);
	}
	function handlePropertyChange(nativeEvent) {
		if ("value" === nativeEvent.propertyName && getInstIfValueChanged(activeElementInst$1)) {
			var dispatchQueue = [];
			createAndAccumulateChangeEvent(dispatchQueue, activeElementInst$1, nativeEvent, getEventTarget(nativeEvent));
			batchedUpdates$1(runEventInBatch, dispatchQueue);
		}
	}
	function handleEventsForInputEventPolyfill(domEventName, target, targetInst) {
		"focusin" === domEventName ? (stopWatchingForValueChange(), activeElement$1 = target, activeElementInst$1 = targetInst, activeElement$1.attachEvent("onpropertychange", handlePropertyChange)) : "focusout" === domEventName && stopWatchingForValueChange();
	}
	function getTargetInstForInputEventPolyfill(domEventName) {
		if ("selectionchange" === domEventName || "keyup" === domEventName || "keydown" === domEventName) return getInstIfValueChanged(activeElementInst$1);
	}
	function getTargetInstForClickEvent(domEventName, targetInst) {
		if ("click" === domEventName) return getInstIfValueChanged(targetInst);
	}
	function getTargetInstForInputOrChangeEvent(domEventName, targetInst) {
		if ("input" === domEventName || "change" === domEventName) return getInstIfValueChanged(targetInst);
	}
	function is(x, y) {
		return x === y && (0 !== x || 1 / x === 1 / y) || x !== x && y !== y;
	}
	var objectIs = "function" === typeof Object.is ? Object.is : is;
	function shallowEqual(objA, objB) {
		if (objectIs(objA, objB)) return !0;
		if ("object" !== typeof objA || null === objA || "object" !== typeof objB || null === objB) return !1;
		var keysA = Object.keys(objA), keysB = Object.keys(objB);
		if (keysA.length !== keysB.length) return !1;
		for (keysB = 0; keysB < keysA.length; keysB++) {
			var currentKey = keysA[keysB];
			if (!hasOwnProperty.call(objB, currentKey) || !objectIs(objA[currentKey], objB[currentKey])) return !1;
		}
		return !0;
	}
	function getActiveElement(doc) {
		doc = doc || ("undefined" !== typeof document ? document : void 0);
		if ("undefined" === typeof doc) return null;
		try {
			return doc.activeElement || doc.body;
		} catch (e$20) {
			return doc.body;
		}
	}
	function getLeafNode(node) {
		for (; node && node.firstChild;) node = node.firstChild;
		return node;
	}
	function getNodeForCharacterOffset(root, offset) {
		var node = getLeafNode(root);
		root = 0;
		for (var nodeEnd; node;) {
			if (3 === node.nodeType) {
				nodeEnd = root + node.textContent.length;
				if (root <= offset && nodeEnd >= offset) return {
					node,
					offset: offset - root
				};
				root = nodeEnd;
			}
			a: {
				for (; node;) {
					if (node.nextSibling) {
						node = node.nextSibling;
						break a;
					}
					node = node.parentNode;
				}
				node = void 0;
			}
			node = getLeafNode(node);
		}
	}
	function containsNode(outerNode, innerNode) {
		return outerNode && innerNode ? outerNode === innerNode ? !0 : outerNode && 3 === outerNode.nodeType ? !1 : innerNode && 3 === innerNode.nodeType ? containsNode(outerNode, innerNode.parentNode) : "contains" in outerNode ? outerNode.contains(innerNode) : outerNode.compareDocumentPosition ? !!(outerNode.compareDocumentPosition(innerNode) & 16) : !1 : !1;
	}
	function getActiveElementDeep(containerInfo) {
		containerInfo = null != containerInfo && null != containerInfo.ownerDocument && null != containerInfo.ownerDocument.defaultView ? containerInfo.ownerDocument.defaultView : window;
		for (var element = getActiveElement(containerInfo.document); element instanceof containerInfo.HTMLIFrameElement;) {
			try {
				var JSCompiler_inline_result = "string" === typeof element.contentWindow.location.href;
			} catch (err) {
				JSCompiler_inline_result = !1;
			}
			if (JSCompiler_inline_result) containerInfo = element.contentWindow;
			else break;
			element = getActiveElement(containerInfo.document);
		}
		return element;
	}
	function hasSelectionCapabilities(elem) {
		var nodeName = elem && elem.nodeName && elem.nodeName.toLowerCase();
		return nodeName && ("input" === nodeName && ("text" === elem.type || "search" === elem.type || "tel" === elem.type || "url" === elem.type || "password" === elem.type) || "textarea" === nodeName || "true" === elem.contentEditable);
	}
	var skipSelectionChangeEvent = canUseDOM && "documentMode" in document && 11 >= document.documentMode;
	var activeElement = null;
	var activeElementInst = null;
	var lastSelection = null;
	var mouseDown = !1;
	function constructSelectEvent(dispatchQueue, nativeEvent, nativeEventTarget) {
		var doc = nativeEventTarget.window === nativeEventTarget ? nativeEventTarget.document : 9 === nativeEventTarget.nodeType ? nativeEventTarget : nativeEventTarget.ownerDocument;
		mouseDown || null == activeElement || activeElement !== getActiveElement(doc) || (doc = activeElement, "selectionStart" in doc && hasSelectionCapabilities(doc) ? doc = {
			start: doc.selectionStart,
			end: doc.selectionEnd
		} : (doc = (doc.ownerDocument && doc.ownerDocument.defaultView || window).getSelection(), doc = {
			anchorNode: doc.anchorNode,
			anchorOffset: doc.anchorOffset,
			focusNode: doc.focusNode,
			focusOffset: doc.focusOffset
		}), lastSelection && shallowEqual(lastSelection, doc) || (lastSelection = doc, doc = accumulateTwoPhaseListeners(activeElementInst, "onSelect"), 0 < doc.length && (nativeEvent = new SyntheticEvent("onSelect", "select", null, nativeEvent, nativeEventTarget), dispatchQueue.push({
			event: nativeEvent,
			listeners: doc
		}), nativeEvent.target = activeElement)));
	}
	function makePrefixMap(styleProp, eventName) {
		var prefixes = {};
		prefixes[styleProp.toLowerCase()] = eventName.toLowerCase();
		prefixes["Webkit" + styleProp] = "webkit" + eventName;
		prefixes["Moz" + styleProp] = "moz" + eventName;
		return prefixes;
	}
	var vendorPrefixes = {
		animationend: makePrefixMap("Animation", "AnimationEnd"),
		animationiteration: makePrefixMap("Animation", "AnimationIteration"),
		animationstart: makePrefixMap("Animation", "AnimationStart"),
		transitionrun: makePrefixMap("Transition", "TransitionRun"),
		transitionstart: makePrefixMap("Transition", "TransitionStart"),
		transitioncancel: makePrefixMap("Transition", "TransitionCancel"),
		transitionend: makePrefixMap("Transition", "TransitionEnd")
	};
	var prefixedEventNames = {};
	var style = {};
	canUseDOM && (style = document.createElement("div").style, "AnimationEvent" in window || (delete vendorPrefixes.animationend.animation, delete vendorPrefixes.animationiteration.animation, delete vendorPrefixes.animationstart.animation), "TransitionEvent" in window || delete vendorPrefixes.transitionend.transition);
	function getVendorPrefixedEventName(eventName) {
		if (prefixedEventNames[eventName]) return prefixedEventNames[eventName];
		if (!vendorPrefixes[eventName]) return eventName;
		var prefixMap = vendorPrefixes[eventName], styleProp;
		for (styleProp in prefixMap) if (prefixMap.hasOwnProperty(styleProp) && styleProp in style) return prefixedEventNames[eventName] = prefixMap[styleProp];
		return eventName;
	}
	var ANIMATION_END = getVendorPrefixedEventName("animationend");
	var ANIMATION_ITERATION = getVendorPrefixedEventName("animationiteration");
	var ANIMATION_START = getVendorPrefixedEventName("animationstart");
	var TRANSITION_RUN = getVendorPrefixedEventName("transitionrun");
	var TRANSITION_START = getVendorPrefixedEventName("transitionstart");
	var TRANSITION_CANCEL = getVendorPrefixedEventName("transitioncancel");
	var TRANSITION_END = getVendorPrefixedEventName("transitionend");
	var topLevelEventsToReactNames = /* @__PURE__ */ new Map();
	var simpleEventPluginEvents = "abort auxClick beforeToggle cancel canPlay canPlayThrough click close contextMenu copy cut drag dragEnd dragEnter dragExit dragLeave dragOver dragStart drop durationChange emptied encrypted ended error fullscreenChange fullscreenError gotPointerCapture input invalid keyDown keyPress keyUp load loadedData loadedMetadata loadStart lostPointerCapture mouseDown mouseMove mouseOut mouseOver mouseUp paste pause play playing pointerCancel pointerDown pointerMove pointerOut pointerOver pointerUp progress rateChange reset resize seeked seeking stalled submit suspend timeUpdate touchCancel touchEnd touchStart volumeChange scroll toggle touchMove waiting wheel".split(" ");
	simpleEventPluginEvents.push("scrollEnd");
	function registerSimpleEvent(domEventName, reactName) {
		topLevelEventsToReactNames.set(domEventName, reactName);
		registerTwoPhaseEvent(reactName, [domEventName]);
	}
	var globalClientIdCounter$1 = 0;
	function getViewTransitionName(props, instance) {
		if (null != props.name && "auto" !== props.name) return props.name;
		if (null !== instance.autoName) return instance.autoName;
		props = pendingEffectsRoot.identifierPrefix;
		var globalClientId = globalClientIdCounter$1++;
		props = "_" + props + "t_" + globalClientId.toString(32) + "_";
		return instance.autoName = props;
	}
	function getClassNameByType(classByType) {
		if (null == classByType || "string" === typeof classByType) return classByType;
		var className = null, activeTypes = pendingTransitionTypes;
		if (null !== activeTypes) for (var i = 0; i < activeTypes.length; i++) {
			var match = classByType[activeTypes[i]];
			if (null != match) {
				if ("none" === match) return "none";
				className = null == className ? match : className + (" " + match);
			}
		}
		return null == className ? classByType.default : className;
	}
	function getViewTransitionClassName(defaultClass, eventClass) {
		defaultClass = getClassNameByType(defaultClass);
		eventClass = getClassNameByType(eventClass);
		return null == eventClass ? "auto" === defaultClass ? null : defaultClass : "auto" === eventClass ? null : eventClass;
	}
	var reportGlobalError = "function" === typeof reportError ? reportError : function(error) {
		if ("object" === typeof window && "function" === typeof window.ErrorEvent) {
			var event = new window.ErrorEvent("error", {
				bubbles: !0,
				cancelable: !0,
				message: "object" === typeof error && null !== error && "string" === typeof error.message ? String(error.message) : String(error),
				error
			});
			if (!window.dispatchEvent(event)) return;
		} else if ("object" === typeof process && "function" === typeof process.emit) {
			process.emit("uncaughtException", error);
			return;
		}
		console.error(error);
	};
	var concurrentQueues = [];
	var concurrentQueuesIndex = 0;
	var concurrentlyUpdatedLanes = 0;
	function finishQueueingConcurrentUpdates() {
		for (var endIndex = concurrentQueuesIndex, i = concurrentlyUpdatedLanes = concurrentQueuesIndex = 0; i < endIndex;) {
			var fiber = concurrentQueues[i];
			concurrentQueues[i++] = null;
			var queue = concurrentQueues[i];
			concurrentQueues[i++] = null;
			var update = concurrentQueues[i];
			concurrentQueues[i++] = null;
			var lane = concurrentQueues[i];
			concurrentQueues[i++] = null;
			if (null !== queue && null !== update) {
				var pending = queue.pending;
				null === pending ? update.next = update : (update.next = pending.next, pending.next = update);
				queue.pending = update;
			}
			0 !== lane && markUpdateLaneFromFiberToRoot(fiber, update, lane);
		}
	}
	function enqueueUpdate$1(fiber, queue, update, lane) {
		concurrentQueues[concurrentQueuesIndex++] = fiber;
		concurrentQueues[concurrentQueuesIndex++] = queue;
		concurrentQueues[concurrentQueuesIndex++] = update;
		concurrentQueues[concurrentQueuesIndex++] = lane;
		concurrentlyUpdatedLanes |= lane;
		fiber.lanes |= lane;
		fiber = fiber.alternate;
		null !== fiber && (fiber.lanes |= lane);
	}
	function enqueueConcurrentHookUpdate(fiber, queue, update, lane) {
		enqueueUpdate$1(fiber, queue, update, lane);
		return getRootForUpdatedFiber(fiber);
	}
	function enqueueConcurrentRenderForLane(fiber, lane) {
		enqueueUpdate$1(fiber, null, null, lane);
		return getRootForUpdatedFiber(fiber);
	}
	function markUpdateLaneFromFiberToRoot(sourceFiber, update, lane) {
		sourceFiber.lanes |= lane;
		var alternate = sourceFiber.alternate;
		null !== alternate && (alternate.lanes |= lane);
		for (var isHidden = !1, parent = sourceFiber.return; null !== parent;) parent.childLanes |= lane, alternate = parent.alternate, null !== alternate && (alternate.childLanes |= lane), 22 === parent.tag && (sourceFiber = parent.stateNode, null === sourceFiber || sourceFiber._visibility & 1 || (isHidden = !0)), sourceFiber = parent, parent = parent.return;
		return 3 === sourceFiber.tag ? (parent = sourceFiber.stateNode, isHidden && null !== update && (isHidden = 31 - clz32(lane), sourceFiber = parent.hiddenUpdates, alternate = sourceFiber[isHidden], null === alternate ? sourceFiber[isHidden] = [update] : alternate.push(update), update.lane = lane | 536870912), parent) : null;
	}
	function getRootForUpdatedFiber(sourceFiber) {
		if (50 < nestedUpdateCount) throw nestedUpdateCount = 0, rootWithNestedUpdates = null, Error(formatProdErrorMessage(185));
		for (var parent = sourceFiber.return; null !== parent;) sourceFiber = parent, parent = sourceFiber.return;
		return 3 === sourceFiber.tag ? sourceFiber.stateNode : null;
	}
	var emptyContextObject = {};
	function FiberNode(tag, pendingProps, key, mode) {
		this.tag = tag;
		this.key = key;
		this.sibling = this.child = this.return = this.stateNode = this.type = this.elementType = null;
		this.index = 0;
		this.refCleanup = this.ref = null;
		this.pendingProps = pendingProps;
		this.dependencies = this.memoizedState = this.updateQueue = this.memoizedProps = null;
		this.mode = mode;
		this.subtreeFlags = this.flags = 0;
		this.deletions = null;
		this.childLanes = this.lanes = 0;
		this.alternate = null;
	}
	function createFiberImplClass(tag, pendingProps, key, mode) {
		return new FiberNode(tag, pendingProps, key, mode);
	}
	function shouldConstruct(Component) {
		Component = Component.prototype;
		return !(!Component || !Component.isReactComponent);
	}
	function createWorkInProgress(current, pendingProps) {
		var workInProgress = current.alternate;
		null === workInProgress ? (workInProgress = createFiberImplClass(current.tag, pendingProps, current.key, current.mode), workInProgress.elementType = current.elementType, workInProgress.type = current.type, workInProgress.stateNode = current.stateNode, workInProgress.alternate = current, current.alternate = workInProgress) : (workInProgress.pendingProps = pendingProps, workInProgress.type = current.type, workInProgress.flags = 0, workInProgress.subtreeFlags = 0, workInProgress.deletions = null);
		workInProgress.flags = current.flags & 0x47f00000;
		workInProgress.childLanes = current.childLanes;
		workInProgress.lanes = current.lanes;
		workInProgress.child = current.child;
		workInProgress.memoizedProps = current.memoizedProps;
		workInProgress.memoizedState = current.memoizedState;
		workInProgress.updateQueue = current.updateQueue;
		pendingProps = current.dependencies;
		workInProgress.dependencies = null === pendingProps ? null : {
			lanes: pendingProps.lanes,
			firstContext: pendingProps.firstContext
		};
		workInProgress.sibling = current.sibling;
		workInProgress.index = current.index;
		workInProgress.ref = current.ref;
		workInProgress.refCleanup = current.refCleanup;
		return workInProgress;
	}
	function resetWorkInProgress(workInProgress, renderLanes) {
		workInProgress.flags &= 0x47f00002;
		var current = workInProgress.alternate;
		null === current ? (workInProgress.childLanes = 0, workInProgress.lanes = renderLanes, workInProgress.child = null, workInProgress.subtreeFlags = 0, workInProgress.memoizedProps = null, workInProgress.memoizedState = null, workInProgress.updateQueue = null, workInProgress.dependencies = null, workInProgress.stateNode = null) : (workInProgress.childLanes = current.childLanes, workInProgress.lanes = current.lanes, workInProgress.child = current.child, workInProgress.subtreeFlags = 0, workInProgress.deletions = null, workInProgress.memoizedProps = current.memoizedProps, workInProgress.memoizedState = current.memoizedState, workInProgress.updateQueue = current.updateQueue, workInProgress.type = current.type, renderLanes = current.dependencies, workInProgress.dependencies = null === renderLanes ? null : {
			lanes: renderLanes.lanes,
			firstContext: renderLanes.firstContext
		});
		return workInProgress;
	}
	function createFiberFromTypeAndProps(type, key, pendingProps, owner, mode, lanes) {
		var fiberTag = 0;
		owner = type;
		if ("function" === typeof owner) shouldConstruct(owner) && (fiberTag = 1);
		else if ("string" === typeof owner) fiberTag = isHostHoistableType(type, pendingProps, contextStackCursor.current) ? 26 : "html" === type || "head" === type || "body" === type ? 27 : 5;
		else a: switch (owner) {
			case REACT_ACTIVITY_TYPE: return type = createFiberImplClass(31, pendingProps, key, mode), type.elementType = REACT_ACTIVITY_TYPE, type.lanes = lanes, type;
			case REACT_FRAGMENT_TYPE: return createFiberFromFragment(pendingProps.children, mode, lanes, key);
			case REACT_STRICT_MODE_TYPE:
				fiberTag = 8;
				mode |= 24;
				break;
			case REACT_PROFILER_TYPE: return type = createFiberImplClass(12, pendingProps, key, mode | 2), type.elementType = REACT_PROFILER_TYPE, type.lanes = lanes, type;
			case REACT_SUSPENSE_TYPE: return type = createFiberImplClass(13, pendingProps, key, mode), type.elementType = REACT_SUSPENSE_TYPE, type.lanes = lanes, type;
			case REACT_SUSPENSE_LIST_TYPE: return type = createFiberImplClass(19, pendingProps, key, mode), type.elementType = REACT_SUSPENSE_LIST_TYPE, type.lanes = lanes, type;
			case REACT_LEGACY_HIDDEN_TYPE:
			case REACT_VIEW_TRANSITION_TYPE: return type = mode | 32, type = createFiberImplClass(30, pendingProps, key, type), type.elementType = REACT_VIEW_TRANSITION_TYPE, type.lanes = lanes, type.stateNode = {
				autoName: null,
				paired: null,
				clones: null,
				ref: null
			}, type;
			default:
				if ("object" === typeof owner && null !== owner) switch (owner.$$typeof) {
					case REACT_CONTEXT_TYPE:
						fiberTag = 10;
						break a;
					case REACT_CONSUMER_TYPE:
						fiberTag = 9;
						break a;
					case REACT_FORWARD_REF_TYPE:
						fiberTag = 11;
						break a;
					case REACT_MEMO_TYPE:
						fiberTag = 14;
						break a;
					case REACT_LAZY_TYPE:
						fiberTag = 16;
						owner = null;
						break a;
				}
				fiberTag = 29;
				pendingProps = Error(formatProdErrorMessage(130, null === type ? "null" : typeof type, ""));
				owner = null;
		}
		key = createFiberImplClass(fiberTag, pendingProps, key, mode);
		key.elementType = type;
		key.type = owner;
		key.lanes = lanes;
		return key;
	}
	function createFiberFromFragment(elements, mode, lanes, key) {
		elements = createFiberImplClass(7, elements, key, mode);
		elements.lanes = lanes;
		return elements;
	}
	function createFiberFromText(content, mode, lanes) {
		content = createFiberImplClass(6, content, null, mode);
		content.lanes = lanes;
		return content;
	}
	function createFiberFromDehydratedFragment(dehydratedNode) {
		var fiber = createFiberImplClass(18, null, null, 0);
		fiber.stateNode = dehydratedNode;
		return fiber;
	}
	function createFiberFromPortal(portal, mode, lanes) {
		mode = createFiberImplClass(4, null !== portal.children ? portal.children : [], portal.key, mode);
		mode.lanes = lanes;
		mode.stateNode = {
			containerInfo: portal.containerInfo,
			pendingChildren: null,
			implementation: portal.implementation
		};
		return mode;
	}
	var CapturedStacks = /* @__PURE__ */ new WeakMap();
	function createCapturedValueAtFiber(value, source) {
		if ("object" === typeof value && null !== value) {
			var existing = CapturedStacks.get(value);
			if (void 0 !== existing) return existing;
			source = {
				value,
				source,
				stack: getStackByFiberInDevAndProd(source)
			};
			CapturedStacks.set(value, source);
			return source;
		}
		return {
			value,
			source,
			stack: getStackByFiberInDevAndProd(source)
		};
	}
	var forkStack = [];
	var forkStackIndex = 0;
	var treeForkProvider = null;
	var treeForkCount = 0;
	var idStack = [];
	var idStackIndex = 0;
	var treeContextProvider = null;
	var treeContextId = 1;
	var treeContextOverflow = "";
	function pushTreeFork(workInProgress, totalChildren) {
		forkStack[forkStackIndex++] = treeForkCount;
		forkStack[forkStackIndex++] = treeForkProvider;
		treeForkProvider = workInProgress;
		treeForkCount = totalChildren;
	}
	function pushTreeId(workInProgress, totalChildren, index) {
		idStack[idStackIndex++] = treeContextId;
		idStack[idStackIndex++] = treeContextOverflow;
		idStack[idStackIndex++] = treeContextProvider;
		treeContextProvider = workInProgress;
		var baseIdWithLeadingBit = treeContextId;
		workInProgress = treeContextOverflow;
		var baseLength = 32 - clz32(baseIdWithLeadingBit) - 1;
		baseIdWithLeadingBit &= ~(1 << baseLength);
		index += 1;
		var length = 32 - clz32(totalChildren) + baseLength;
		if (30 < length) {
			var numberOfOverflowBits = baseLength - baseLength % 5;
			length = (baseIdWithLeadingBit & (1 << numberOfOverflowBits) - 1).toString(32);
			baseIdWithLeadingBit >>= numberOfOverflowBits;
			baseLength -= numberOfOverflowBits;
			treeContextId = 1 << 32 - clz32(totalChildren) + baseLength | index << baseLength | baseIdWithLeadingBit;
			treeContextOverflow = length + workInProgress;
		} else treeContextId = 1 << length | index << baseLength | baseIdWithLeadingBit, treeContextOverflow = workInProgress;
	}
	function pushMaterializedTreeId(workInProgress) {
		null !== workInProgress.return && (pushTreeFork(workInProgress, 1), pushTreeId(workInProgress, 1, 0));
	}
	function popTreeContext(workInProgress) {
		for (; workInProgress === treeForkProvider;) treeForkProvider = forkStack[--forkStackIndex], forkStack[forkStackIndex] = null, treeForkCount = forkStack[--forkStackIndex], forkStack[forkStackIndex] = null;
		for (; workInProgress === treeContextProvider;) treeContextProvider = idStack[--idStackIndex], idStack[idStackIndex] = null, treeContextOverflow = idStack[--idStackIndex], idStack[idStackIndex] = null, treeContextId = idStack[--idStackIndex], idStack[idStackIndex] = null;
	}
	function restoreSuspendedTreeContext(workInProgress, suspendedContext) {
		idStack[idStackIndex++] = treeContextId;
		idStack[idStackIndex++] = treeContextOverflow;
		idStack[idStackIndex++] = treeContextProvider;
		treeContextId = suspendedContext.id;
		treeContextOverflow = suspendedContext.overflow;
		treeContextProvider = workInProgress;
	}
	var hydrationParentFiber = null;
	var nextHydratableInstance = null;
	var isHydrating = !1;
	var hydrationErrors = null;
	var rootOrSingletonContext = !1;
	var HydrationMismatchException = Error(formatProdErrorMessage(519));
	function throwOnHydrationMismatch(fiber) {
		queueHydrationError(createCapturedValueAtFiber(Error(formatProdErrorMessage(418, 1 < arguments.length && void 0 !== arguments[1] && arguments[1] ? "text" : "HTML", "")), fiber));
		throw HydrationMismatchException;
	}
	function prepareToHydrateHostInstance(fiber) {
		var instance = fiber.stateNode, type = fiber.type, props = fiber.memoizedProps;
		instance[internalInstanceKey] = fiber;
		instance[internalPropsKey] = props;
		switch (type) {
			case "dialog":
				listenToNonDelegatedEvent("cancel", instance);
				listenToNonDelegatedEvent("close", instance);
				break;
			case "iframe":
			case "object":
			case "embed":
				listenToNonDelegatedEvent("load", instance);
				break;
			case "video":
			case "audio":
				for (type = 0; type < mediaEventTypes.length; type++) listenToNonDelegatedEvent(mediaEventTypes[type], instance);
				break;
			case "source":
				listenToNonDelegatedEvent("error", instance);
				break;
			case "img":
			case "image":
			case "link":
				listenToNonDelegatedEvent("error", instance);
				listenToNonDelegatedEvent("load", instance);
				break;
			case "details":
				listenToNonDelegatedEvent("toggle", instance);
				break;
			case "input":
				listenToNonDelegatedEvent("invalid", instance);
				initInput(instance, props.value, props.defaultValue, props.checked, props.defaultChecked, props.type, props.name, !0);
				break;
			case "select":
				listenToNonDelegatedEvent("invalid", instance);
				break;
			case "textarea": listenToNonDelegatedEvent("invalid", instance), initTextarea(instance, props.value, props.defaultValue, props.children);
		}
		type = props.children;
		"string" !== typeof type && "number" !== typeof type && "bigint" !== typeof type || instance.textContent === "" + type || !0 === props.suppressHydrationWarning || checkForUnmatchedText(instance.textContent, type) ? (null != props.popover && (listenToNonDelegatedEvent("beforetoggle", instance), listenToNonDelegatedEvent("toggle", instance)), null != props.onScroll && listenToNonDelegatedEvent("scroll", instance), null != props.onScrollEnd && listenToNonDelegatedEvent("scrollend", instance), null != props.onClick && (instance.onclick = noop$1), instance = !0) : instance = !1;
		instance || throwOnHydrationMismatch(fiber, !0);
	}
	function popToNextHostParent(fiber) {
		for (hydrationParentFiber = fiber.return; hydrationParentFiber;) switch (hydrationParentFiber.tag) {
			case 5:
			case 31:
			case 13:
				rootOrSingletonContext = !1;
				return;
			case 27:
			case 3:
				rootOrSingletonContext = !0;
				return;
			default: hydrationParentFiber = hydrationParentFiber.return;
		}
	}
	function popHydrationState(fiber) {
		if (fiber !== hydrationParentFiber) return !1;
		if (!isHydrating) return popToNextHostParent(fiber), isHydrating = !0, !1;
		var tag = fiber.tag, JSCompiler_temp;
		if (JSCompiler_temp = 3 !== tag && 27 !== tag) {
			if (JSCompiler_temp = 5 === tag) JSCompiler_temp = fiber.type, JSCompiler_temp = !("form" !== JSCompiler_temp && "button" !== JSCompiler_temp) || shouldSetTextContent(fiber.type, fiber.memoizedProps);
			JSCompiler_temp = !JSCompiler_temp;
		}
		JSCompiler_temp && nextHydratableInstance && throwOnHydrationMismatch(fiber);
		popToNextHostParent(fiber);
		if (13 === tag) {
			fiber = fiber.memoizedState;
			fiber = null !== fiber ? fiber.dehydrated : null;
			if (!fiber) throw Error(formatProdErrorMessage(317));
			nextHydratableInstance = getNextHydratableInstanceAfterHydrationBoundary(fiber);
		} else if (31 === tag) {
			fiber = fiber.memoizedState;
			fiber = null !== fiber ? fiber.dehydrated : null;
			if (!fiber) throw Error(formatProdErrorMessage(317));
			nextHydratableInstance = getNextHydratableInstanceAfterHydrationBoundary(fiber);
		} else 27 === tag ? (tag = nextHydratableInstance, isSingletonScope(fiber.type) ? (fiber = previousHydratableOnEnteringScopedSingleton, previousHydratableOnEnteringScopedSingleton = null, nextHydratableInstance = fiber) : nextHydratableInstance = tag) : nextHydratableInstance = hydrationParentFiber ? getNextHydratable(fiber.stateNode.nextSibling) : null;
		return !0;
	}
	function resetHydrationState() {
		nextHydratableInstance = hydrationParentFiber = null;
		isHydrating = !1;
	}
	function upgradeHydrationErrorsToRecoverable() {
		var queuedErrors = hydrationErrors;
		null !== queuedErrors && (null === workInProgressRootRecoverableErrors ? workInProgressRootRecoverableErrors = queuedErrors : workInProgressRootRecoverableErrors.push.apply(workInProgressRootRecoverableErrors, queuedErrors), hydrationErrors = null);
		return queuedErrors;
	}
	function queueHydrationError(error) {
		null === hydrationErrors ? hydrationErrors = [error] : hydrationErrors.push(error);
	}
	var valueCursor = createCursor(null);
	var currentlyRenderingFiber$1 = null;
	var lastContextDependency = null;
	function pushProvider(providerFiber, context, nextValue) {
		push(valueCursor, context._currentValue);
		context._currentValue = nextValue;
	}
	function popProvider(context) {
		context._currentValue = valueCursor.current;
		pop(valueCursor);
	}
	function scheduleContextWorkOnParentPath(parent, renderLanes, propagationRoot) {
		for (; null !== parent;) {
			var alternate = parent.alternate;
			(parent.childLanes & renderLanes) !== renderLanes ? (parent.childLanes |= renderLanes, null !== alternate && (alternate.childLanes |= renderLanes)) : null !== alternate && (alternate.childLanes & renderLanes) !== renderLanes && (alternate.childLanes |= renderLanes);
			if (parent === propagationRoot) break;
			parent = parent.return;
		}
	}
	function propagateContextChanges(workInProgress, contexts, renderLanes, forcePropagateEntireTree) {
		var fiber = workInProgress.child;
		null !== fiber && (fiber.return = workInProgress);
		for (; null !== fiber;) {
			var list = fiber.dependencies;
			if (null !== list) {
				var nextFiber = fiber.child;
				list = list.firstContext;
				a: for (; null !== list;) {
					var dependency = list;
					list = fiber;
					for (var i = 0; i < contexts.length; i++) if (dependency.context === contexts[i]) {
						list.lanes |= renderLanes;
						dependency = list.alternate;
						null !== dependency && (dependency.lanes |= renderLanes);
						scheduleContextWorkOnParentPath(list.return, renderLanes, workInProgress);
						forcePropagateEntireTree || (nextFiber = null);
						break a;
					}
					list = dependency.next;
				}
			} else if (18 === fiber.tag) {
				nextFiber = fiber.return;
				if (null === nextFiber) throw Error(formatProdErrorMessage(341));
				nextFiber.lanes |= renderLanes;
				list = nextFiber.alternate;
				null !== list && (list.lanes |= renderLanes);
				scheduleContextWorkOnParentPath(nextFiber, renderLanes, workInProgress);
				nextFiber = null;
			} else 13 === fiber.tag && null !== fiber.memoizedState && null === fiber.memoizedState.dehydrated ? (fiber.lanes |= renderLanes, nextFiber = fiber.alternate, null !== nextFiber && (nextFiber.lanes |= renderLanes), scheduleContextWorkOnParentPath(fiber.return, renderLanes, workInProgress), nextFiber = fiber.child, nextFiber = null !== nextFiber ? nextFiber.sibling : null) : nextFiber = fiber.child;
			if (null !== nextFiber) nextFiber.return = fiber;
			else for (nextFiber = fiber; null !== nextFiber;) {
				if (nextFiber === workInProgress) {
					nextFiber = null;
					break;
				}
				fiber = nextFiber.sibling;
				if (null !== fiber) {
					fiber.return = nextFiber.return;
					nextFiber = fiber;
					break;
				}
				nextFiber = nextFiber.return;
			}
			fiber = nextFiber;
		}
	}
	function propagateParentContextChanges(current, workInProgress, renderLanes, forcePropagateEntireTree) {
		current = null;
		for (var parent = workInProgress, isInsidePropagationBailout = !1; null !== parent;) {
			if (!isInsidePropagationBailout) {
				if (0 !== (parent.flags & 524288)) isInsidePropagationBailout = !0;
				else if (0 !== (parent.flags & 262144)) break;
			}
			if (10 === parent.tag) {
				var currentParent = parent.alternate;
				if (null === currentParent) throw Error(formatProdErrorMessage(387));
				currentParent = currentParent.memoizedProps;
				if (null !== currentParent) {
					var context = parent.type;
					objectIs(parent.pendingProps.value, currentParent.value) || (null !== current ? current.push(context) : current = [context]);
				}
			} else if (parent === hostTransitionProviderCursor.current) {
				currentParent = parent.alternate;
				if (null === currentParent) throw Error(formatProdErrorMessage(387));
				currentParent.memoizedState.memoizedState !== parent.memoizedState.memoizedState && (null !== current ? current.push(HostTransitionContext) : current = [HostTransitionContext]);
			}
			parent = parent.return;
		}
		null !== current && propagateContextChanges(workInProgress, current, renderLanes, forcePropagateEntireTree);
		workInProgress.flags |= 262144;
		return null !== current;
	}
	function checkIfContextChanged(currentDependencies) {
		for (currentDependencies = currentDependencies.firstContext; null !== currentDependencies;) {
			if (!objectIs(currentDependencies.context._currentValue, currentDependencies.memoizedValue)) return !0;
			currentDependencies = currentDependencies.next;
		}
		return !1;
	}
	function prepareToReadContext(workInProgress) {
		currentlyRenderingFiber$1 = workInProgress;
		lastContextDependency = null;
		workInProgress = workInProgress.dependencies;
		null !== workInProgress && (workInProgress.firstContext = null);
	}
	function readContext(context) {
		return readContextForConsumer(currentlyRenderingFiber$1, context);
	}
	function readContextDuringReconciliation(consumer, context) {
		null === currentlyRenderingFiber$1 && prepareToReadContext(consumer);
		return readContextForConsumer(consumer, context);
	}
	function readContextForConsumer(consumer, context) {
		var value = context._currentValue;
		context = {
			context,
			memoizedValue: value,
			next: null
		};
		if (null === lastContextDependency) {
			if (null === consumer) throw Error(formatProdErrorMessage(308));
			lastContextDependency = context;
			consumer.dependencies = {
				lanes: 0,
				firstContext: context
			};
			consumer.flags |= 524288;
		} else lastContextDependency = lastContextDependency.next = context;
		return value;
	}
	var AbortControllerLocal = "undefined" !== typeof AbortController ? AbortController : function() {
		var listeners = [], signal = this.signal = {
			aborted: !1,
			addEventListener: function(type, listener) {
				listeners.push(listener);
			}
		};
		this.abort = function() {
			signal.aborted = !0;
			listeners.forEach(function(listener) {
				return listener();
			});
		};
	};
	var scheduleCallback$2 = Scheduler.unstable_scheduleCallback;
	var NormalPriority = Scheduler.unstable_NormalPriority;
	var CacheContext = {
		$$typeof: REACT_CONTEXT_TYPE,
		Consumer: null,
		Provider: null,
		_currentValue: null,
		_currentValue2: null,
		_threadCount: 0
	};
	function createCache() {
		return {
			controller: new AbortControllerLocal(),
			data: /* @__PURE__ */ new Map(),
			refCount: 0
		};
	}
	function releaseCache(cache) {
		cache.refCount--;
		0 === cache.refCount && scheduleCallback$2(NormalPriority, function() {
			cache.controller.abort();
		});
	}
	function queueTransitionTypes(root, transitionTypes) {
		if (0 !== (root.pendingLanes & 4194048)) {
			var queued = root.transitionTypes;
			null === queued && (queued = root.transitionTypes = []);
			for (root = 0; root < transitionTypes.length; root++) {
				var transitionType = transitionTypes[root];
				-1 === queued.indexOf(transitionType) && queued.push(transitionType);
			}
		}
	}
	var entangledTransitionTypes = null;
	function claimQueuedTransitionTypes(root) {
		var claimed = root.transitionTypes;
		root.transitionTypes = null;
		return claimed;
	}
	var currentEntangledListeners = null;
	var currentEntangledPendingCount = 0;
	var currentEntangledLane = 0;
	var currentEntangledActionThenable = null;
	function entangleAsyncAction(transition, thenable) {
		if (null === currentEntangledListeners) {
			var entangledListeners = currentEntangledListeners = [];
			currentEntangledPendingCount = 0;
			currentEntangledLane = requestTransitionLane();
			currentEntangledActionThenable = {
				status: "pending",
				value: void 0,
				then: function(resolve) {
					entangledListeners.push(resolve);
				}
			};
		}
		currentEntangledPendingCount++;
		thenable.then(pingEngtangledActionScope, pingEngtangledActionScope);
		return thenable;
	}
	function pingEngtangledActionScope() {
		if (0 === --currentEntangledPendingCount && (entangledTransitionTypes = null, null !== currentEntangledListeners)) {
			null !== currentEntangledActionThenable && (currentEntangledActionThenable.status = "fulfilled");
			var listeners = currentEntangledListeners;
			currentEntangledListeners = null;
			currentEntangledLane = 0;
			currentEntangledActionThenable = null;
			for (var i = 0; i < listeners.length; i++) (0, listeners[i])();
		}
	}
	function chainThenableValue(thenable, result) {
		var listeners = [], thenableWithOverride = {
			status: "pending",
			value: null,
			reason: null,
			then: function(resolve) {
				listeners.push(resolve);
			}
		};
		thenable.then(function() {
			thenableWithOverride.status = "fulfilled";
			thenableWithOverride.value = result;
			for (var i = 0; i < listeners.length; i++) (0, listeners[i])(result);
		}, function(error) {
			thenableWithOverride.status = "rejected";
			thenableWithOverride.reason = error;
			for (error = 0; error < listeners.length; error++) (0, listeners[error])(void 0);
		});
		return thenableWithOverride;
	}
	var prevOnStartTransitionFinish = ReactSharedInternals.S;
	ReactSharedInternals.S = function(transition, returnValue) {
		globalMostRecentTransitionTime = now();
		"object" === typeof returnValue && null !== returnValue && "function" === typeof returnValue.then && entangleAsyncAction(transition, returnValue);
		if (null !== entangledTransitionTypes) for (var root$28 = firstScheduledRoot; null !== root$28;) queueTransitionTypes(root$28, entangledTransitionTypes), root$28 = root$28.next;
		root$28 = transition.types;
		if (null !== root$28) {
			for (var root$29 = firstScheduledRoot; null !== root$29;) queueTransitionTypes(root$29, root$28), root$29 = root$29.next;
			if (0 !== currentEntangledLane) {
				root$29 = entangledTransitionTypes;
				null === root$29 && (root$29 = entangledTransitionTypes = []);
				for (var i = 0; i < root$28.length; i++) {
					var transitionType = root$28[i];
					-1 === root$29.indexOf(transitionType) && root$29.push(transitionType);
				}
			}
		}
		null !== prevOnStartTransitionFinish && prevOnStartTransitionFinish(transition, returnValue);
	};
	var resumedCache = createCursor(null);
	function peekCacheFromPool() {
		var cacheResumedFromPreviousRender = resumedCache.current;
		return null !== cacheResumedFromPreviousRender ? cacheResumedFromPreviousRender : workInProgressRoot.pooledCache;
	}
	function pushTransition(offscreenWorkInProgress, prevCachePool) {
		null === prevCachePool ? push(resumedCache, resumedCache.current) : push(resumedCache, prevCachePool.pool);
	}
	function getSuspendedCache() {
		var cacheFromPool = peekCacheFromPool();
		return null === cacheFromPool ? null : {
			parent: CacheContext._currentValue,
			pool: cacheFromPool
		};
	}
	var SuspenseException = Error(formatProdErrorMessage(460));
	var SuspenseyCommitException = Error(formatProdErrorMessage(474));
	var SuspenseActionException = Error(formatProdErrorMessage(542));
	var noopSuspenseyCommitThenable = { then: function() {} };
	function isThenableResolved(thenable) {
		thenable = thenable.status;
		return "fulfilled" === thenable || "rejected" === thenable;
	}
	function trackUsedThenable(thenableState, thenable, index) {
		index = thenableState[index];
		void 0 === index ? thenableState.push(thenable) : index !== thenable && (thenable.then(noop$1, noop$1), thenable = index);
		switch (thenable.status) {
			case "fulfilled": return thenable.value;
			case "rejected":
				thenableState = thenable.reason;
				checkIfUseWrappedInAsyncCatch(thenableState);
				if (void 0 === thenableState && !("reason" in thenable)) throw Error(formatProdErrorMessage(600));
				throw thenableState;
			default:
				if ("string" === typeof thenable.status) thenable.then(noop$1, noop$1);
				else {
					thenableState = workInProgressRoot;
					if (null !== thenableState && 100 < thenableState.shellSuspendCounter) throw Error(formatProdErrorMessage(482));
					thenableState = thenable;
					thenableState.status = "pending";
					thenableState.then(function(fulfilledValue) {
						if ("pending" === thenable.status) {
							var fulfilledThenable = thenable;
							fulfilledThenable.status = "fulfilled";
							fulfilledThenable.value = fulfilledValue;
						}
					}, function(error) {
						if ("pending" === thenable.status) {
							var rejectedThenable = thenable;
							rejectedThenable.status = "rejected";
							rejectedThenable.reason = error;
						}
					});
				}
				switch (thenable.status) {
					case "fulfilled": return thenable.value;
					case "rejected": throw thenableState = thenable.reason, checkIfUseWrappedInAsyncCatch(thenableState), thenableState;
				}
				suspendedThenable = thenable;
				throw SuspenseException;
		}
	}
	function resolveLazy(lazyType) {
		try {
			return (0, lazyType._init)(lazyType._payload);
		} catch (x) {
			if (null !== x && "object" === typeof x && "function" === typeof x.then) throw suspendedThenable = x, SuspenseException;
			throw x;
		}
	}
	var suspendedThenable = null;
	function getSuspendedThenable() {
		if (null === suspendedThenable) throw Error(formatProdErrorMessage(459));
		var thenable = suspendedThenable;
		suspendedThenable = null;
		return thenable;
	}
	function checkIfUseWrappedInAsyncCatch(rejectedReason) {
		if (rejectedReason === SuspenseException || rejectedReason === SuspenseActionException) throw Error(formatProdErrorMessage(483));
	}
	var thenableState$1 = null;
	var thenableIndexCounter$1 = 0;
	function unwrapThenable(thenable) {
		var index = thenableIndexCounter$1;
		thenableIndexCounter$1 += 1;
		null === thenableState$1 && (thenableState$1 = []);
		return trackUsedThenable(thenableState$1, thenable, index);
	}
	function coerceRef(workInProgress, element) {
		element = element.props.ref;
		workInProgress.ref = void 0 !== element ? element : null;
	}
	function throwOnInvalidObjectTypeImpl(returnFiber, newChild) {
		if (newChild.$$typeof === REACT_LEGACY_ELEMENT_TYPE) throw Error(formatProdErrorMessage(525));
		returnFiber = Object.prototype.toString.call(newChild);
		throw Error(formatProdErrorMessage(31, "[object Object]" === returnFiber ? "object with keys {" + Object.keys(newChild).join(", ") + "}" : returnFiber));
	}
	function createChildReconciler(shouldTrackSideEffects) {
		function deleteChild(returnFiber, childToDelete) {
			if (shouldTrackSideEffects) {
				var deletions = returnFiber.deletions;
				null === deletions ? (returnFiber.deletions = [childToDelete], returnFiber.flags |= 16) : deletions.push(childToDelete);
			}
		}
		function deleteRemainingChildren(returnFiber, currentFirstChild) {
			if (!shouldTrackSideEffects) return null;
			for (; null !== currentFirstChild;) deleteChild(returnFiber, currentFirstChild), currentFirstChild = currentFirstChild.sibling;
			return null;
		}
		function mapRemainingChildren(currentFirstChild) {
			for (var existingChildren = /* @__PURE__ */ new Map(); null !== currentFirstChild;) null === currentFirstChild.key ? existingChildren.set(currentFirstChild.index, currentFirstChild) : existingChildren.set(currentFirstChild.key, currentFirstChild), currentFirstChild = currentFirstChild.sibling;
			return existingChildren;
		}
		function useFiber(fiber, pendingProps) {
			fiber = createWorkInProgress(fiber, pendingProps);
			fiber.index = 0;
			fiber.sibling = null;
			return fiber;
		}
		function placeChild(newFiber, lastPlacedIndex, newIndex) {
			newFiber.index = newIndex;
			if (!shouldTrackSideEffects) return newFiber.flags |= 1048576, lastPlacedIndex;
			newIndex = newFiber.alternate;
			if (null !== newIndex) return newIndex = newIndex.index, newIndex < lastPlacedIndex ? (newFiber.flags |= 2, lastPlacedIndex) : newIndex;
			newFiber.flags |= 0x8000002;
			return lastPlacedIndex;
		}
		function placeSingleChild(newFiber) {
			shouldTrackSideEffects && null === newFiber.alternate && (newFiber.flags |= 0x8000002);
			return newFiber;
		}
		function updateTextNode(returnFiber, current, textContent, lanes) {
			if (null === current || 6 !== current.tag) return current = createFiberFromText(textContent, returnFiber.mode, lanes), current.return = returnFiber, current;
			current = useFiber(current, textContent);
			current.return = returnFiber;
			return current;
		}
		function updateElement(returnFiber, current, element, lanes) {
			var elementType = element.type;
			if (elementType === REACT_FRAGMENT_TYPE) return returnFiber = updateFragment(returnFiber, current, element.props.children, lanes, element.key), coerceRef(returnFiber, element), returnFiber;
			if (null !== current && (current.elementType === elementType || "object" === typeof elementType && null !== elementType && elementType.$$typeof === REACT_LAZY_TYPE && resolveLazy(elementType) === current.type)) return current = useFiber(current, element.props), coerceRef(current, element), current.return = returnFiber, current;
			current = createFiberFromTypeAndProps(element.type, element.key, element.props, null, returnFiber.mode, lanes);
			coerceRef(current, element);
			current.return = returnFiber;
			return current;
		}
		function updatePortal(returnFiber, current, portal, lanes) {
			if (null === current || 4 !== current.tag || current.stateNode.containerInfo !== portal.containerInfo || current.stateNode.implementation !== portal.implementation) return current = createFiberFromPortal(portal, returnFiber.mode, lanes), current.return = returnFiber, current;
			current = useFiber(current, portal.children || []);
			current.return = returnFiber;
			return current;
		}
		function updateFragment(returnFiber, current, fragment, lanes, key) {
			if (null === current || 7 !== current.tag) return current = createFiberFromFragment(fragment, returnFiber.mode, lanes, key), current.return = returnFiber, current;
			current = useFiber(current, fragment);
			current.return = returnFiber;
			return current;
		}
		function createChild(returnFiber, newChild, lanes) {
			if ("string" === typeof newChild && "" !== newChild || "number" === typeof newChild || "bigint" === typeof newChild) return newChild = createFiberFromText("" + newChild, returnFiber.mode, lanes), newChild.return = returnFiber, newChild;
			if ("object" === typeof newChild && null !== newChild) {
				switch (newChild.$$typeof) {
					case REACT_ELEMENT_TYPE: return lanes = createFiberFromTypeAndProps(newChild.type, newChild.key, newChild.props, null, returnFiber.mode, lanes), coerceRef(lanes, newChild), lanes.return = returnFiber, lanes;
					case REACT_PORTAL_TYPE: return newChild = createFiberFromPortal(newChild, returnFiber.mode, lanes), newChild.return = returnFiber, newChild;
					case REACT_LAZY_TYPE: return newChild = resolveLazy(newChild), createChild(returnFiber, newChild, lanes);
				}
				if (isArrayImpl(newChild) || getIteratorFn(newChild)) return newChild = createFiberFromFragment(newChild, returnFiber.mode, lanes, null), newChild.return = returnFiber, newChild;
				if ("function" === typeof newChild.then) return createChild(returnFiber, unwrapThenable(newChild), lanes);
				if (newChild.$$typeof === REACT_CONTEXT_TYPE) return createChild(returnFiber, readContextDuringReconciliation(returnFiber, newChild), lanes);
				throwOnInvalidObjectTypeImpl(returnFiber, newChild);
			}
			return null;
		}
		function updateSlot(returnFiber, oldFiber, newChild, lanes) {
			var key = null !== oldFiber ? oldFiber.key : null;
			if ("string" === typeof newChild && "" !== newChild || "number" === typeof newChild || "bigint" === typeof newChild) return null !== key ? null : updateTextNode(returnFiber, oldFiber, "" + newChild, lanes);
			if ("object" === typeof newChild && null !== newChild) {
				switch (newChild.$$typeof) {
					case REACT_ELEMENT_TYPE: return newChild.key === key ? updateElement(returnFiber, oldFiber, newChild, lanes) : null;
					case REACT_PORTAL_TYPE: return newChild.key === key ? updatePortal(returnFiber, oldFiber, newChild, lanes) : null;
					case REACT_LAZY_TYPE: return newChild = resolveLazy(newChild), updateSlot(returnFiber, oldFiber, newChild, lanes);
				}
				if (isArrayImpl(newChild) || getIteratorFn(newChild)) return null !== key ? null : updateFragment(returnFiber, oldFiber, newChild, lanes, null);
				if ("function" === typeof newChild.then) return updateSlot(returnFiber, oldFiber, unwrapThenable(newChild), lanes);
				if (newChild.$$typeof === REACT_CONTEXT_TYPE) return updateSlot(returnFiber, oldFiber, readContextDuringReconciliation(returnFiber, newChild), lanes);
				throwOnInvalidObjectTypeImpl(returnFiber, newChild);
			}
			return null;
		}
		function updateFromMap(existingChildren, returnFiber, newIdx, newChild, lanes) {
			if ("string" === typeof newChild && "" !== newChild || "number" === typeof newChild || "bigint" === typeof newChild) return existingChildren = existingChildren.get(newIdx) || null, updateTextNode(returnFiber, existingChildren, "" + newChild, lanes);
			if ("object" === typeof newChild && null !== newChild) {
				switch (newChild.$$typeof) {
					case REACT_ELEMENT_TYPE: return existingChildren = existingChildren.get(null === newChild.key ? newIdx : newChild.key) || null, updateElement(returnFiber, existingChildren, newChild, lanes);
					case REACT_PORTAL_TYPE: return existingChildren = existingChildren.get(null === newChild.key ? newIdx : newChild.key) || null, updatePortal(returnFiber, existingChildren, newChild, lanes);
					case REACT_LAZY_TYPE: return newChild = resolveLazy(newChild), updateFromMap(existingChildren, returnFiber, newIdx, newChild, lanes);
				}
				if (isArrayImpl(newChild) || getIteratorFn(newChild)) return existingChildren = existingChildren.get(newIdx) || null, updateFragment(returnFiber, existingChildren, newChild, lanes, null);
				if ("function" === typeof newChild.then) return updateFromMap(existingChildren, returnFiber, newIdx, unwrapThenable(newChild), lanes);
				if (newChild.$$typeof === REACT_CONTEXT_TYPE) return updateFromMap(existingChildren, returnFiber, newIdx, readContextDuringReconciliation(returnFiber, newChild), lanes);
				throwOnInvalidObjectTypeImpl(returnFiber, newChild);
			}
			return null;
		}
		function reconcileChildrenArray(returnFiber, currentFirstChild, newChildren, lanes) {
			for (var resultingFirstChild = null, previousNewFiber = null, oldFiber = currentFirstChild, newIdx = currentFirstChild = 0, nextOldFiber = null; null !== oldFiber && newIdx < newChildren.length; newIdx++) {
				oldFiber.index > newIdx ? (nextOldFiber = oldFiber, oldFiber = null) : nextOldFiber = oldFiber.sibling;
				var newFiber = updateSlot(returnFiber, oldFiber, newChildren[newIdx], lanes);
				if (null === newFiber) {
					null === oldFiber && (oldFiber = nextOldFiber);
					break;
				}
				shouldTrackSideEffects && oldFiber && null === newFiber.alternate && deleteChild(returnFiber, oldFiber);
				currentFirstChild = placeChild(newFiber, currentFirstChild, newIdx);
				null === previousNewFiber ? resultingFirstChild = newFiber : previousNewFiber.sibling = newFiber;
				previousNewFiber = newFiber;
				oldFiber = nextOldFiber;
			}
			if (newIdx === newChildren.length) return deleteRemainingChildren(returnFiber, oldFiber), isHydrating && pushTreeFork(returnFiber, newIdx), resultingFirstChild;
			if (null === oldFiber) {
				for (; newIdx < newChildren.length; newIdx++) oldFiber = createChild(returnFiber, newChildren[newIdx], lanes), null !== oldFiber && (currentFirstChild = placeChild(oldFiber, currentFirstChild, newIdx), null === previousNewFiber ? resultingFirstChild = oldFiber : previousNewFiber.sibling = oldFiber, previousNewFiber = oldFiber);
				isHydrating && pushTreeFork(returnFiber, newIdx);
				return resultingFirstChild;
			}
			for (oldFiber = mapRemainingChildren(oldFiber); newIdx < newChildren.length; newIdx++) nextOldFiber = updateFromMap(oldFiber, returnFiber, newIdx, newChildren[newIdx], lanes), null !== nextOldFiber && (shouldTrackSideEffects && (newFiber = nextOldFiber.alternate, null !== newFiber && oldFiber.delete(null === newFiber.key ? newIdx : newFiber.key)), currentFirstChild = placeChild(nextOldFiber, currentFirstChild, newIdx), null === previousNewFiber ? resultingFirstChild = nextOldFiber : previousNewFiber.sibling = nextOldFiber, previousNewFiber = nextOldFiber);
			shouldTrackSideEffects && oldFiber.forEach(function(child) {
				return deleteChild(returnFiber, child);
			});
			isHydrating && pushTreeFork(returnFiber, newIdx);
			return resultingFirstChild;
		}
		function reconcileChildrenIterator(returnFiber, currentFirstChild, newChildren, lanes) {
			if (null == newChildren) throw Error(formatProdErrorMessage(151));
			for (var resultingFirstChild = null, previousNewFiber = null, oldFiber = currentFirstChild, newIdx = currentFirstChild = 0, nextOldFiber = null, step = newChildren.next(); null !== oldFiber && !step.done; newIdx++, step = newChildren.next()) {
				oldFiber.index > newIdx ? (nextOldFiber = oldFiber, oldFiber = null) : nextOldFiber = oldFiber.sibling;
				var newFiber = updateSlot(returnFiber, oldFiber, step.value, lanes);
				if (null === newFiber) {
					null === oldFiber && (oldFiber = nextOldFiber);
					break;
				}
				shouldTrackSideEffects && oldFiber && null === newFiber.alternate && deleteChild(returnFiber, oldFiber);
				currentFirstChild = placeChild(newFiber, currentFirstChild, newIdx);
				null === previousNewFiber ? resultingFirstChild = newFiber : previousNewFiber.sibling = newFiber;
				previousNewFiber = newFiber;
				oldFiber = nextOldFiber;
			}
			if (step.done) return deleteRemainingChildren(returnFiber, oldFiber), isHydrating && pushTreeFork(returnFiber, newIdx), resultingFirstChild;
			if (null === oldFiber) {
				for (; !step.done; newIdx++, step = newChildren.next()) step = createChild(returnFiber, step.value, lanes), null !== step && (currentFirstChild = placeChild(step, currentFirstChild, newIdx), null === previousNewFiber ? resultingFirstChild = step : previousNewFiber.sibling = step, previousNewFiber = step);
				isHydrating && pushTreeFork(returnFiber, newIdx);
				return resultingFirstChild;
			}
			for (oldFiber = mapRemainingChildren(oldFiber); !step.done; newIdx++, step = newChildren.next()) step = updateFromMap(oldFiber, returnFiber, newIdx, step.value, lanes), null !== step && (shouldTrackSideEffects && (nextOldFiber = step.alternate, null !== nextOldFiber && oldFiber.delete(null === nextOldFiber.key ? newIdx : nextOldFiber.key)), currentFirstChild = placeChild(step, currentFirstChild, newIdx), null === previousNewFiber ? resultingFirstChild = step : previousNewFiber.sibling = step, previousNewFiber = step);
			shouldTrackSideEffects && oldFiber.forEach(function(child) {
				return deleteChild(returnFiber, child);
			});
			isHydrating && pushTreeFork(returnFiber, newIdx);
			return resultingFirstChild;
		}
		function reconcileChildFibersImpl(returnFiber, currentFirstChild, newChild, lanes) {
			"object" === typeof newChild && null !== newChild && newChild.type === REACT_FRAGMENT_TYPE && null === newChild.key && void 0 === newChild.props.ref && (newChild = newChild.props.children);
			if ("object" === typeof newChild && null !== newChild) {
				switch (newChild.$$typeof) {
					case REACT_ELEMENT_TYPE:
						a: {
							for (var key = newChild.key; null !== currentFirstChild;) {
								if (currentFirstChild.key === key) {
									key = newChild.type;
									if (key === REACT_FRAGMENT_TYPE) {
										if (7 === currentFirstChild.tag) {
											deleteRemainingChildren(returnFiber, currentFirstChild.sibling);
											lanes = useFiber(currentFirstChild, newChild.props.children);
											coerceRef(lanes, newChild);
											lanes.return = returnFiber;
											returnFiber = lanes;
											break a;
										}
									} else if (currentFirstChild.elementType === key || "object" === typeof key && null !== key && key.$$typeof === REACT_LAZY_TYPE && resolveLazy(key) === currentFirstChild.type) {
										deleteRemainingChildren(returnFiber, currentFirstChild.sibling);
										lanes = useFiber(currentFirstChild, newChild.props);
										coerceRef(lanes, newChild);
										lanes.return = returnFiber;
										returnFiber = lanes;
										break a;
									}
									deleteRemainingChildren(returnFiber, currentFirstChild);
									break;
								} else deleteChild(returnFiber, currentFirstChild);
								currentFirstChild = currentFirstChild.sibling;
							}
							newChild.type === REACT_FRAGMENT_TYPE ? (lanes = createFiberFromFragment(newChild.props.children, returnFiber.mode, lanes, newChild.key), coerceRef(lanes, newChild), lanes.return = returnFiber, returnFiber = lanes) : (lanes = createFiberFromTypeAndProps(newChild.type, newChild.key, newChild.props, null, returnFiber.mode, lanes), coerceRef(lanes, newChild), lanes.return = returnFiber, returnFiber = lanes);
						}
						return placeSingleChild(returnFiber);
					case REACT_PORTAL_TYPE:
						a: {
							for (key = newChild.key; null !== currentFirstChild;) {
								if (currentFirstChild.key === key) if (4 === currentFirstChild.tag && currentFirstChild.stateNode.containerInfo === newChild.containerInfo && currentFirstChild.stateNode.implementation === newChild.implementation) {
									deleteRemainingChildren(returnFiber, currentFirstChild.sibling);
									lanes = useFiber(currentFirstChild, newChild.children || []);
									lanes.return = returnFiber;
									returnFiber = lanes;
									break a;
								} else {
									deleteRemainingChildren(returnFiber, currentFirstChild);
									break;
								}
								else deleteChild(returnFiber, currentFirstChild);
								currentFirstChild = currentFirstChild.sibling;
							}
							lanes = createFiberFromPortal(newChild, returnFiber.mode, lanes);
							lanes.return = returnFiber;
							returnFiber = lanes;
						}
						return placeSingleChild(returnFiber);
					case REACT_LAZY_TYPE: return newChild = resolveLazy(newChild), reconcileChildFibersImpl(returnFiber, currentFirstChild, newChild, lanes);
				}
				if (isArrayImpl(newChild)) return reconcileChildrenArray(returnFiber, currentFirstChild, newChild, lanes);
				if (getIteratorFn(newChild)) {
					key = getIteratorFn(newChild);
					if ("function" !== typeof key) throw Error(formatProdErrorMessage(150));
					newChild = key.call(newChild);
					return reconcileChildrenIterator(returnFiber, currentFirstChild, newChild, lanes);
				}
				if ("function" === typeof newChild.then) return reconcileChildFibersImpl(returnFiber, currentFirstChild, unwrapThenable(newChild), lanes);
				if (newChild.$$typeof === REACT_CONTEXT_TYPE) return reconcileChildFibersImpl(returnFiber, currentFirstChild, readContextDuringReconciliation(returnFiber, newChild), lanes);
				throwOnInvalidObjectTypeImpl(returnFiber, newChild);
			}
			return "string" === typeof newChild && "" !== newChild || "number" === typeof newChild || "bigint" === typeof newChild ? (newChild = "" + newChild, null !== currentFirstChild && 6 === currentFirstChild.tag ? (deleteRemainingChildren(returnFiber, currentFirstChild.sibling), lanes = useFiber(currentFirstChild, newChild), lanes.return = returnFiber, returnFiber = lanes) : (deleteRemainingChildren(returnFiber, currentFirstChild), lanes = createFiberFromText(newChild, returnFiber.mode, lanes), lanes.return = returnFiber, returnFiber = lanes), placeSingleChild(returnFiber)) : deleteRemainingChildren(returnFiber, currentFirstChild);
		}
		return function(returnFiber, currentFirstChild, newChild, lanes) {
			try {
				thenableIndexCounter$1 = 0;
				var firstChildFiber = reconcileChildFibersImpl(returnFiber, currentFirstChild, newChild, lanes);
				thenableState$1 = null;
				return firstChildFiber;
			} catch (x) {
				if (x === SuspenseException || x === SuspenseActionException) throw x;
				var fiber = createFiberImplClass(29, x, null, returnFiber.mode);
				fiber.lanes = lanes;
				fiber.return = returnFiber;
				return fiber;
			}
		};
	}
	var reconcileChildFibers = createChildReconciler(!0);
	var mountChildFibers = createChildReconciler(!1);
	var hasForceUpdate = !1;
	function initializeUpdateQueue(fiber) {
		fiber.updateQueue = {
			baseState: fiber.memoizedState,
			firstBaseUpdate: null,
			lastBaseUpdate: null,
			shared: {
				pending: null,
				lanes: 0,
				hiddenCallbacks: null
			},
			callbacks: null
		};
	}
	function cloneUpdateQueue(current, workInProgress) {
		current = current.updateQueue;
		workInProgress.updateQueue === current && (workInProgress.updateQueue = {
			baseState: current.baseState,
			firstBaseUpdate: current.firstBaseUpdate,
			lastBaseUpdate: current.lastBaseUpdate,
			shared: current.shared,
			callbacks: null
		});
	}
	function createUpdate(lane) {
		return {
			lane,
			tag: 0,
			payload: null,
			callback: null,
			next: null
		};
	}
	function enqueueUpdate(fiber, update, lane) {
		var updateQueue = fiber.updateQueue;
		if (null === updateQueue) return null;
		updateQueue = updateQueue.shared;
		if (0 !== (executionContext & 2)) {
			var pending = updateQueue.pending;
			null === pending ? update.next = update : (update.next = pending.next, pending.next = update);
			updateQueue.pending = update;
			update = getRootForUpdatedFiber(fiber);
			markUpdateLaneFromFiberToRoot(fiber, null, lane);
			return update;
		}
		enqueueUpdate$1(fiber, updateQueue, update, lane);
		return getRootForUpdatedFiber(fiber);
	}
	function entangleTransitions(root, fiber, lane) {
		fiber = fiber.updateQueue;
		if (null !== fiber && (fiber = fiber.shared, 0 !== (lane & 4194048))) {
			var queueLanes = fiber.lanes;
			queueLanes &= root.pendingLanes;
			lane |= queueLanes;
			fiber.lanes = lane;
			markRootEntangled(root, lane);
		}
	}
	function enqueueCapturedUpdate(workInProgress, capturedUpdate) {
		var queue = workInProgress.updateQueue, current = workInProgress.alternate;
		if (null !== current && (current = current.updateQueue, queue === current)) {
			var newFirst = null, newLast = null;
			queue = queue.firstBaseUpdate;
			if (null !== queue) {
				do {
					var clone = {
						lane: queue.lane,
						tag: queue.tag,
						payload: queue.payload,
						callback: null,
						next: null
					};
					null === newLast ? newFirst = newLast = clone : newLast = newLast.next = clone;
					queue = queue.next;
				} while (null !== queue);
				null === newLast ? newFirst = newLast = capturedUpdate : newLast = newLast.next = capturedUpdate;
			} else newFirst = newLast = capturedUpdate;
			queue = {
				baseState: current.baseState,
				firstBaseUpdate: newFirst,
				lastBaseUpdate: newLast,
				shared: current.shared,
				callbacks: current.callbacks
			};
			workInProgress.updateQueue = queue;
			return;
		}
		workInProgress = queue.lastBaseUpdate;
		null === workInProgress ? queue.firstBaseUpdate = capturedUpdate : workInProgress.next = capturedUpdate;
		queue.lastBaseUpdate = capturedUpdate;
	}
	var didReadFromEntangledAsyncAction = !1;
	function suspendIfUpdateReadFromEntangledAsyncAction() {
		if (didReadFromEntangledAsyncAction) {
			var entangledActionThenable = currentEntangledActionThenable;
			if (null !== entangledActionThenable) throw entangledActionThenable;
		}
	}
	function processUpdateQueue(workInProgress$jscomp$0, props, instance$jscomp$0, renderLanes) {
		didReadFromEntangledAsyncAction = !1;
		var queue = workInProgress$jscomp$0.updateQueue;
		hasForceUpdate = !1;
		var firstBaseUpdate = queue.firstBaseUpdate, lastBaseUpdate = queue.lastBaseUpdate, pendingQueue = queue.shared.pending;
		if (null !== pendingQueue) {
			queue.shared.pending = null;
			var lastPendingUpdate = pendingQueue, firstPendingUpdate = lastPendingUpdate.next;
			lastPendingUpdate.next = null;
			null === lastBaseUpdate ? firstBaseUpdate = firstPendingUpdate : lastBaseUpdate.next = firstPendingUpdate;
			lastBaseUpdate = lastPendingUpdate;
			var current = workInProgress$jscomp$0.alternate;
			null !== current && (current = current.updateQueue, pendingQueue = current.lastBaseUpdate, pendingQueue !== lastBaseUpdate && (null === pendingQueue ? current.firstBaseUpdate = firstPendingUpdate : pendingQueue.next = firstPendingUpdate, current.lastBaseUpdate = lastPendingUpdate));
		}
		if (null !== firstBaseUpdate) {
			var newState = queue.baseState;
			lastBaseUpdate = 0;
			current = firstPendingUpdate = lastPendingUpdate = null;
			pendingQueue = firstBaseUpdate;
			do {
				var updateLane = pendingQueue.lane & -536870913, isHiddenUpdate = updateLane !== pendingQueue.lane;
				if (isHiddenUpdate ? (workInProgressRootRenderLanes & updateLane) === updateLane : (renderLanes & updateLane) === updateLane) {
					0 !== updateLane && updateLane === currentEntangledLane && (didReadFromEntangledAsyncAction = !0);
					null !== current && (current = current.next = {
						lane: 0,
						tag: pendingQueue.tag,
						payload: pendingQueue.payload,
						callback: null,
						next: null
					});
					a: {
						var workInProgress = workInProgress$jscomp$0, update = pendingQueue;
						updateLane = props;
						var instance = instance$jscomp$0;
						switch (update.tag) {
							case 1:
								workInProgress = update.payload;
								if ("function" === typeof workInProgress) {
									newState = workInProgress.call(instance, newState, updateLane);
									break a;
								}
								newState = workInProgress;
								break a;
							case 3: workInProgress.flags = workInProgress.flags & -65537 | 128;
							case 0:
								workInProgress = update.payload;
								updateLane = "function" === typeof workInProgress ? workInProgress.call(instance, newState, updateLane) : workInProgress;
								if (null === updateLane || void 0 === updateLane) break a;
								newState = assign({}, newState, updateLane);
								break a;
							case 2: hasForceUpdate = !0;
						}
					}
					updateLane = pendingQueue.callback;
					null !== updateLane && (workInProgress$jscomp$0.flags |= 64, isHiddenUpdate && (workInProgress$jscomp$0.flags |= 8192), isHiddenUpdate = queue.callbacks, null === isHiddenUpdate ? queue.callbacks = [updateLane] : isHiddenUpdate.push(updateLane));
				} else isHiddenUpdate = {
					lane: updateLane,
					tag: pendingQueue.tag,
					payload: pendingQueue.payload,
					callback: pendingQueue.callback,
					next: null
				}, null === current ? (firstPendingUpdate = current = isHiddenUpdate, lastPendingUpdate = newState) : current = current.next = isHiddenUpdate, lastBaseUpdate |= updateLane;
				pendingQueue = pendingQueue.next;
				if (null === pendingQueue) if (pendingQueue = queue.shared.pending, null === pendingQueue) break;
				else isHiddenUpdate = pendingQueue, pendingQueue = isHiddenUpdate.next, isHiddenUpdate.next = null, queue.lastBaseUpdate = isHiddenUpdate, queue.shared.pending = null;
			} while (1);
			null === current && (lastPendingUpdate = newState);
			queue.baseState = lastPendingUpdate;
			queue.firstBaseUpdate = firstPendingUpdate;
			queue.lastBaseUpdate = current;
			null === firstBaseUpdate && (queue.shared.lanes = 0);
			workInProgressRootSkippedLanes |= lastBaseUpdate;
			workInProgress$jscomp$0.lanes = lastBaseUpdate;
			workInProgress$jscomp$0.memoizedState = newState;
		}
	}
	function callCallback(callback, context) {
		if ("function" !== typeof callback) throw Error(formatProdErrorMessage(191, callback));
		callback.call(context);
	}
	function commitCallbacks(updateQueue, context) {
		var callbacks = updateQueue.callbacks;
		if (null !== callbacks) for (updateQueue.callbacks = null, updateQueue = 0; updateQueue < callbacks.length; updateQueue++) callCallback(callbacks[updateQueue], context);
	}
	var currentTreeHiddenStackCursor = createCursor(null);
	var prevEntangledRenderLanesCursor = createCursor(0);
	function pushHiddenContext(fiber, context) {
		fiber = entangledRenderLanes;
		push(prevEntangledRenderLanesCursor, fiber);
		push(currentTreeHiddenStackCursor, context);
		entangledRenderLanes = fiber | context.baseLanes;
	}
	function reuseHiddenContextOnStack() {
		push(prevEntangledRenderLanesCursor, entangledRenderLanes);
		push(currentTreeHiddenStackCursor, currentTreeHiddenStackCursor.current);
	}
	function popHiddenContext() {
		entangledRenderLanes = prevEntangledRenderLanesCursor.current;
		pop(currentTreeHiddenStackCursor);
		pop(prevEntangledRenderLanesCursor);
	}
	var suspenseHandlerStackCursor = createCursor(null);
	var shellBoundary = null;
	function pushPrimaryTreeSuspenseHandler(handler) {
		var current = handler.alternate;
		push(suspenseStackCursor, suspenseStackCursor.current & 1);
		push(suspenseHandlerStackCursor, handler);
		null === shellBoundary && (null === current || null !== currentTreeHiddenStackCursor.current ? shellBoundary = handler : null !== current.memoizedState && (shellBoundary = handler));
	}
	function pushDehydratedActivitySuspenseHandler(fiber) {
		push(suspenseStackCursor, suspenseStackCursor.current);
		push(suspenseHandlerStackCursor, fiber);
		null === shellBoundary && (shellBoundary = fiber);
	}
	function pushOffscreenSuspenseHandler(fiber) {
		22 === fiber.tag ? (push(suspenseStackCursor, suspenseStackCursor.current), push(suspenseHandlerStackCursor, fiber), null === shellBoundary && (shellBoundary = fiber)) : reuseSuspenseHandlerOnStack();
	}
	function reuseSuspenseHandlerOnStack() {
		push(suspenseStackCursor, suspenseStackCursor.current);
		push(suspenseHandlerStackCursor, suspenseHandlerStackCursor.current);
	}
	function popSuspenseHandler(fiber) {
		pop(suspenseHandlerStackCursor);
		shellBoundary === fiber && (shellBoundary = null);
		pop(suspenseStackCursor);
	}
	var suspenseStackCursor = createCursor(0);
	function pushSuspenseListContext(fiber, newContext) {
		push(suspenseHandlerStackCursor, suspenseHandlerStackCursor.current);
		push(suspenseStackCursor, newContext);
	}
	function popSuspenseListContext(fiber) {
		pop(suspenseStackCursor);
		pop(suspenseHandlerStackCursor);
		shellBoundary === fiber && (shellBoundary = null);
	}
	function findFirstSuspended(row) {
		for (var node = row; null !== node;) {
			if (13 === node.tag) {
				var state = node.memoizedState;
				if (null !== state && (state = state.dehydrated, null === state || isSuspenseInstancePending(state) || isSuspenseInstanceFallback(state))) return node;
			} else if (19 === node.tag && "independent" !== node.memoizedProps.revealOrder) {
				if (0 !== (node.flags & 128)) return node;
			} else if (null !== node.child) {
				node.child.return = node;
				node = node.child;
				continue;
			}
			if (node === row) break;
			for (; null === node.sibling;) {
				if (null === node.return || node.return === row) return null;
				node = node.return;
			}
			node.sibling.return = node.return;
			node = node.sibling;
		}
		return null;
	}
	var renderLanes = 0;
	var currentlyRenderingFiber = null;
	var currentHook = null;
	var workInProgressHook = null;
	var didScheduleRenderPhaseUpdate = !1;
	var didScheduleRenderPhaseUpdateDuringThisPass = !1;
	var shouldDoubleInvokeUserFnsInHooksDEV = !1;
	var localIdCounter = 0;
	var thenableIndexCounter = 0;
	var thenableState = null;
	var globalClientIdCounter = 0;
	function throwInvalidHookError() {
		throw Error(formatProdErrorMessage(321));
	}
	function areHookInputsEqual(nextDeps, prevDeps) {
		if (null === prevDeps) return !1;
		for (var i = 0; i < prevDeps.length && i < nextDeps.length; i++) if (!objectIs(nextDeps[i], prevDeps[i])) return !1;
		return !0;
	}
	function renderWithHooks(current, workInProgress, Component, props, secondArg, nextRenderLanes) {
		renderLanes = nextRenderLanes;
		currentlyRenderingFiber = workInProgress;
		workInProgress.memoizedState = null;
		workInProgress.updateQueue = null;
		workInProgress.lanes = 0;
		ReactSharedInternals.H = null === current || null === current.memoizedState ? HooksDispatcherOnMount : HooksDispatcherOnUpdate;
		shouldDoubleInvokeUserFnsInHooksDEV = !1;
		nextRenderLanes = Component(props, secondArg);
		shouldDoubleInvokeUserFnsInHooksDEV = !1;
		didScheduleRenderPhaseUpdateDuringThisPass && (nextRenderLanes = renderWithHooksAgain(workInProgress, Component, props, secondArg));
		finishRenderingHooks(current);
		return nextRenderLanes;
	}
	function finishRenderingHooks(current) {
		ReactSharedInternals.H = ContextOnlyDispatcher;
		var didRenderTooFewHooks = null !== currentHook && null !== currentHook.next;
		renderLanes = 0;
		workInProgressHook = currentHook = currentlyRenderingFiber = null;
		didScheduleRenderPhaseUpdate = !1;
		thenableIndexCounter = 0;
		thenableState = null;
		if (didRenderTooFewHooks) throw Error(formatProdErrorMessage(300));
		null === current || didReceiveUpdate || (current = current.dependencies, null !== current && checkIfContextChanged(current) && (didReceiveUpdate = !0));
	}
	function renderWithHooksAgain(workInProgress, Component, props, secondArg) {
		currentlyRenderingFiber = workInProgress;
		var numberOfReRenders = 0;
		do {
			didScheduleRenderPhaseUpdateDuringThisPass && (thenableState = null);
			thenableIndexCounter = 0;
			didScheduleRenderPhaseUpdateDuringThisPass = !1;
			if (25 <= numberOfReRenders) throw Error(formatProdErrorMessage(301));
			numberOfReRenders += 1;
			workInProgressHook = currentHook = null;
			if (null != workInProgress.updateQueue) {
				var children = workInProgress.updateQueue;
				children.lastEffect = null;
				children.events = null;
				children.stores = null;
				null != children.memoCache && (children.memoCache.index = 0);
			}
			ReactSharedInternals.H = HooksDispatcherOnRerender;
			children = Component(props, secondArg);
		} while (didScheduleRenderPhaseUpdateDuringThisPass);
		return children;
	}
	function TransitionAwareHostComponent() {
		var dispatcher = ReactSharedInternals.H, maybeThenable = dispatcher.useState()[0];
		maybeThenable = "function" === typeof maybeThenable.then ? useThenable(maybeThenable) : maybeThenable;
		dispatcher = dispatcher.useState()[0];
		(null !== currentHook ? currentHook.memoizedState : null) !== dispatcher && (currentlyRenderingFiber.flags |= 1024);
		return maybeThenable;
	}
	function checkDidRenderIdHook() {
		var didRenderIdHook = 0 !== localIdCounter;
		localIdCounter = 0;
		return didRenderIdHook;
	}
	function bailoutHooks(current, workInProgress, lanes) {
		workInProgress.updateQueue = current.updateQueue;
		workInProgress.flags &= -2053;
		current.lanes &= ~lanes;
	}
	function resetHooksOnUnwind(workInProgress) {
		if (didScheduleRenderPhaseUpdate) {
			for (workInProgress = workInProgress.memoizedState; null !== workInProgress;) {
				var queue = workInProgress.queue;
				null !== queue && (queue.pending = null);
				workInProgress = workInProgress.next;
			}
			didScheduleRenderPhaseUpdate = !1;
		}
		renderLanes = 0;
		workInProgressHook = currentHook = currentlyRenderingFiber = null;
		didScheduleRenderPhaseUpdateDuringThisPass = !1;
		thenableIndexCounter = localIdCounter = 0;
		thenableState = null;
	}
	function mountWorkInProgressHook() {
		var hook = {
			memoizedState: null,
			baseState: null,
			baseQueue: null,
			queue: null,
			next: null
		};
		null === workInProgressHook ? currentlyRenderingFiber.memoizedState = workInProgressHook = hook : workInProgressHook = workInProgressHook.next = hook;
		return workInProgressHook;
	}
	function updateWorkInProgressHook() {
		if (null === currentHook) {
			var nextCurrentHook = currentlyRenderingFiber.alternate;
			nextCurrentHook = null !== nextCurrentHook ? nextCurrentHook.memoizedState : null;
		} else nextCurrentHook = currentHook.next;
		var nextWorkInProgressHook = null === workInProgressHook ? currentlyRenderingFiber.memoizedState : workInProgressHook.next;
		if (null !== nextWorkInProgressHook) workInProgressHook = nextWorkInProgressHook, currentHook = nextCurrentHook;
		else {
			if (null === nextCurrentHook) {
				if (null === currentlyRenderingFiber.alternate) throw Error(formatProdErrorMessage(467));
				throw Error(formatProdErrorMessage(310));
			}
			currentHook = nextCurrentHook;
			nextCurrentHook = {
				memoizedState: currentHook.memoizedState,
				baseState: currentHook.baseState,
				baseQueue: currentHook.baseQueue,
				queue: currentHook.queue,
				next: null
			};
			null === workInProgressHook ? currentlyRenderingFiber.memoizedState = workInProgressHook = nextCurrentHook : workInProgressHook = workInProgressHook.next = nextCurrentHook;
		}
		return workInProgressHook;
	}
	function createFunctionComponentUpdateQueue() {
		return {
			lastEffect: null,
			events: null,
			stores: null,
			memoCache: null
		};
	}
	function useThenable(thenable) {
		var index = thenableIndexCounter;
		thenableIndexCounter += 1;
		null === thenableState && (thenableState = []);
		thenable = trackUsedThenable(thenableState, thenable, index);
		index = currentlyRenderingFiber;
		null === (null === workInProgressHook ? index.memoizedState : workInProgressHook.next) && (index = index.alternate, ReactSharedInternals.H = null === index || null === index.memoizedState ? HooksDispatcherOnMount : HooksDispatcherOnUpdate);
		return thenable;
	}
	function use(usable) {
		if (null !== usable && "object" === typeof usable) {
			if ("function" === typeof usable.then) return useThenable(usable);
			if (usable.$$typeof === REACT_RECOVERABLE_TYPE) return;
			if (usable.$$typeof === REACT_CONTEXT_TYPE) return readContext(usable);
		}
		throw Error(formatProdErrorMessage(438, String(usable)));
	}
	function useMemoCache(size) {
		var memoCache = null, updateQueue = currentlyRenderingFiber.updateQueue;
		null !== updateQueue && (memoCache = updateQueue.memoCache);
		if (null == memoCache) {
			var current = currentlyRenderingFiber.alternate;
			null !== current && (current = current.updateQueue, null !== current && (current = current.memoCache, null != current && (memoCache = {
				data: current.data.map(function(array) {
					return array.slice();
				}),
				index: 0
			})));
		}
		memoCache ??= {
			data: [],
			index: 0
		};
		null === updateQueue && (updateQueue = createFunctionComponentUpdateQueue(), currentlyRenderingFiber.updateQueue = updateQueue);
		updateQueue.memoCache = memoCache;
		updateQueue = memoCache.data[memoCache.index];
		if (void 0 === updateQueue) for (updateQueue = memoCache.data[memoCache.index] = Array(size), current = 0; current < size; current++) updateQueue[current] = REACT_MEMO_CACHE_SENTINEL;
		memoCache.index++;
		return updateQueue;
	}
	function basicStateReducer(state, action) {
		return "function" === typeof action ? action(state) : action;
	}
	function updateReducer(reducer) {
		return updateReducerImpl(updateWorkInProgressHook(), currentHook, reducer);
	}
	function updateReducerImpl(hook, current, reducer) {
		var queue = hook.queue;
		if (null === queue) throw Error(formatProdErrorMessage(311));
		queue.lastRenderedReducer = reducer;
		var baseQueue = hook.baseQueue, pendingQueue = queue.pending;
		if (null !== pendingQueue) {
			if (null !== baseQueue) {
				var baseFirst = baseQueue.next;
				baseQueue.next = pendingQueue.next;
				pendingQueue.next = baseFirst;
			}
			current.baseQueue = baseQueue = pendingQueue;
			queue.pending = null;
		}
		pendingQueue = hook.baseState;
		if (null === baseQueue) hook.memoizedState = pendingQueue;
		else {
			current = baseQueue.next;
			var newBaseQueueFirst = baseFirst = null, newBaseQueueLast = null, update = current, didReadFromEntangledAsyncAction$64 = !1;
			do {
				var updateLane = update.lane & -536870913;
				if (updateLane !== update.lane ? (workInProgressRootRenderLanes & updateLane) === updateLane : (renderLanes & updateLane) === updateLane) {
					var revertLane = update.revertLane;
					if (0 === revertLane) null !== newBaseQueueLast && (newBaseQueueLast = newBaseQueueLast.next = {
						lane: 0,
						revertLane: 0,
						gesture: null,
						action: update.action,
						hasEagerState: update.hasEagerState,
						eagerState: update.eagerState,
						next: null
					}), updateLane === currentEntangledLane && (didReadFromEntangledAsyncAction$64 = !0);
					else if ((renderLanes & revertLane) === revertLane) {
						update = update.next;
						revertLane === currentEntangledLane && (didReadFromEntangledAsyncAction$64 = !0);
						continue;
					} else updateLane = {
						lane: 0,
						revertLane: update.revertLane,
						gesture: null,
						action: update.action,
						hasEagerState: update.hasEagerState,
						eagerState: update.eagerState,
						next: null
					}, null === newBaseQueueLast ? (newBaseQueueFirst = newBaseQueueLast = updateLane, baseFirst = pendingQueue) : newBaseQueueLast = newBaseQueueLast.next = updateLane, currentlyRenderingFiber.lanes |= revertLane, workInProgressRootSkippedLanes |= revertLane;
					updateLane = update.action;
					shouldDoubleInvokeUserFnsInHooksDEV && reducer(pendingQueue, updateLane);
					pendingQueue = update.hasEagerState ? update.eagerState : reducer(pendingQueue, updateLane);
				} else revertLane = {
					lane: updateLane,
					revertLane: update.revertLane,
					gesture: update.gesture,
					action: update.action,
					hasEagerState: update.hasEagerState,
					eagerState: update.eagerState,
					next: null
				}, null === newBaseQueueLast ? (newBaseQueueFirst = newBaseQueueLast = revertLane, baseFirst = pendingQueue) : newBaseQueueLast = newBaseQueueLast.next = revertLane, currentlyRenderingFiber.lanes |= updateLane, workInProgressRootSkippedLanes |= updateLane;
				update = update.next;
			} while (null !== update && update !== current);
			null === newBaseQueueLast ? baseFirst = pendingQueue : newBaseQueueLast.next = newBaseQueueFirst;
			if (!objectIs(pendingQueue, hook.memoizedState) && (didReceiveUpdate = !0, didReadFromEntangledAsyncAction$64 && (reducer = currentEntangledActionThenable, null !== reducer))) throw reducer;
			hook.memoizedState = pendingQueue;
			hook.baseState = baseFirst;
			hook.baseQueue = newBaseQueueLast;
			queue.lastRenderedState = pendingQueue;
		}
		null === baseQueue && (queue.lanes = 0);
		return [hook.memoizedState, queue.dispatch];
	}
	function rerenderReducer(reducer) {
		var hook = updateWorkInProgressHook(), queue = hook.queue;
		if (null === queue) throw Error(formatProdErrorMessage(311));
		queue.lastRenderedReducer = reducer;
		var dispatch = queue.dispatch, lastRenderPhaseUpdate = queue.pending, newState = hook.memoizedState;
		if (null !== lastRenderPhaseUpdate) {
			queue.pending = null;
			var update = lastRenderPhaseUpdate = lastRenderPhaseUpdate.next;
			do
				newState = reducer(newState, update.action), update = update.next;
			while (update !== lastRenderPhaseUpdate);
			objectIs(newState, hook.memoizedState) || (didReceiveUpdate = !0);
			hook.memoizedState = newState;
			null === hook.baseQueue && (hook.baseState = newState);
			queue.lastRenderedState = newState;
		}
		return [newState, dispatch];
	}
	function updateSyncExternalStore(subscribe, getSnapshot, getServerSnapshot) {
		var fiber = currentlyRenderingFiber, hook = updateWorkInProgressHook(), isHydrating$jscomp$0 = isHydrating;
		if (isHydrating$jscomp$0) {
			if (void 0 === getServerSnapshot) throw Error(formatProdErrorMessage(407));
			getServerSnapshot = getServerSnapshot();
		} else getServerSnapshot = getSnapshot();
		var snapshotChanged = !objectIs((currentHook || hook).memoizedState, getServerSnapshot);
		snapshotChanged && (hook.memoizedState = getServerSnapshot, didReceiveUpdate = !0);
		hook = hook.queue;
		updateEffect(subscribeToStore.bind(null, fiber, hook, subscribe), [subscribe]);
		subscribe = hook.getSnapshot !== getSnapshot || snapshotChanged || null !== workInProgressHook && 0 !== (workInProgressHook.memoizedState.tag & 1);
		pushSimpleEffect(subscribe ? 9 : 8, { destroy: void 0 }, updateStoreInstance.bind(null, fiber, hook, getServerSnapshot, getSnapshot), null);
		if (subscribe) {
			fiber.flags |= 2048;
			if (null === workInProgressRoot) throw Error(formatProdErrorMessage(349));
			isHydrating$jscomp$0 || 0 !== (renderLanes & 127) || pushStoreConsistencyCheck(fiber, getSnapshot, getServerSnapshot);
		}
		return getServerSnapshot;
	}
	function pushStoreConsistencyCheck(fiber, getSnapshot, renderedSnapshot) {
		fiber.flags |= 16384;
		fiber = {
			getSnapshot,
			value: renderedSnapshot
		};
		getSnapshot = currentlyRenderingFiber.updateQueue;
		null === getSnapshot ? (getSnapshot = createFunctionComponentUpdateQueue(), currentlyRenderingFiber.updateQueue = getSnapshot, getSnapshot.stores = [fiber]) : (renderedSnapshot = getSnapshot.stores, null === renderedSnapshot ? getSnapshot.stores = [fiber] : renderedSnapshot.push(fiber));
	}
	function updateStoreInstance(fiber, inst, nextSnapshot, getSnapshot) {
		inst.value = nextSnapshot;
		inst.getSnapshot = getSnapshot;
		checkIfSnapshotChanged(inst) && forceStoreRerender(fiber);
	}
	function subscribeToStore(fiber, inst, subscribe) {
		return subscribe(function() {
			checkIfSnapshotChanged(inst) && forceStoreRerender(fiber);
		});
	}
	function checkIfSnapshotChanged(inst) {
		var latestGetSnapshot = inst.getSnapshot;
		inst = inst.value;
		try {
			var nextValue = latestGetSnapshot();
			return !objectIs(inst, nextValue);
		} catch (error) {
			return !0;
		}
	}
	function forceStoreRerender(fiber) {
		var root = enqueueConcurrentRenderForLane(fiber, 2);
		null !== root && scheduleUpdateOnFiber(root, fiber, 2);
	}
	function mountStateImpl(initialState) {
		var hook = mountWorkInProgressHook();
		if ("function" === typeof initialState) {
			var initialStateInitializer = initialState;
			initialState = initialStateInitializer();
			if (shouldDoubleInvokeUserFnsInHooksDEV) {
				setIsStrictModeForDevtools(!0);
				try {
					initialStateInitializer();
				} finally {
					setIsStrictModeForDevtools(!1);
				}
			}
		}
		hook.memoizedState = hook.baseState = initialState;
		hook.queue = {
			pending: null,
			lanes: 0,
			dispatch: null,
			lastRenderedReducer: basicStateReducer,
			lastRenderedState: initialState
		};
		return hook;
	}
	function updateOptimisticImpl(hook, current, passthrough, reducer) {
		hook.baseState = passthrough;
		return updateReducerImpl(hook, currentHook, "function" === typeof reducer ? reducer : basicStateReducer);
	}
	function dispatchActionState(fiber, actionQueue, setPendingState, setState, payload) {
		if (isRenderPhaseUpdate(fiber)) throw Error(formatProdErrorMessage(485));
		fiber = actionQueue.action;
		if (null !== fiber) {
			var actionNode = {
				payload,
				action: fiber,
				next: null,
				isTransition: !0,
				status: "pending",
				value: null,
				reason: null,
				listeners: [],
				then: function(listener) {
					actionNode.listeners.push(listener);
				}
			};
			null !== ReactSharedInternals.T ? setPendingState(!0) : actionNode.isTransition = !1;
			setState(actionNode);
			setPendingState = actionQueue.pending;
			null === setPendingState ? (actionNode.next = actionQueue.pending = actionNode, runActionStateAction(actionQueue, actionNode)) : (actionNode.next = setPendingState.next, actionQueue.pending = setPendingState.next = actionNode);
		}
	}
	function runActionStateAction(actionQueue, node) {
		var action = node.action, payload = node.payload, prevState = actionQueue.state;
		if (node.isTransition) {
			var prevTransition = ReactSharedInternals.T, currentTransition = {};
			currentTransition.types = null !== prevTransition ? prevTransition.types : null;
			ReactSharedInternals.T = currentTransition;
			try {
				var returnValue = action(prevState, payload), onStartTransitionFinish = ReactSharedInternals.S;
				null !== onStartTransitionFinish && onStartTransitionFinish(currentTransition, returnValue);
				handleActionReturnValue(actionQueue, node, returnValue);
			} catch (error) {
				onActionError(actionQueue, node, error);
			} finally {
				null !== prevTransition && null !== currentTransition.types && (prevTransition.types = currentTransition.types), ReactSharedInternals.T = prevTransition;
			}
		} else try {
			prevTransition = action(prevState, payload), handleActionReturnValue(actionQueue, node, prevTransition);
		} catch (error$70) {
			onActionError(actionQueue, node, error$70);
		}
	}
	function handleActionReturnValue(actionQueue, node, returnValue) {
		null !== returnValue && "object" === typeof returnValue && "function" === typeof returnValue.then ? returnValue.then(function(nextState) {
			onActionSuccess(actionQueue, node, nextState);
		}, function(error) {
			return onActionError(actionQueue, node, error);
		}) : onActionSuccess(actionQueue, node, returnValue);
	}
	function onActionSuccess(actionQueue, actionNode, nextState) {
		actionNode.status = "fulfilled";
		actionNode.value = nextState;
		notifyActionListeners(actionNode);
		actionQueue.state = nextState;
		actionNode = actionQueue.pending;
		null !== actionNode && (nextState = actionNode.next, nextState === actionNode ? actionQueue.pending = null : (nextState = nextState.next, actionNode.next = nextState, runActionStateAction(actionQueue, nextState)));
	}
	function onActionError(actionQueue, actionNode, error) {
		var last = actionQueue.pending;
		actionQueue.pending = null;
		if (null !== last) {
			last = last.next;
			do
				actionNode.status = "rejected", actionNode.reason = error, notifyActionListeners(actionNode), actionNode = actionNode.next;
			while (actionNode !== last);
		}
		actionQueue.action = null;
	}
	function notifyActionListeners(actionNode) {
		actionNode = actionNode.listeners;
		for (var i = 0; i < actionNode.length; i++) (0, actionNode[i])();
	}
	function actionStateReducer(oldState, newState) {
		return newState;
	}
	function mountActionState(action, initialStateProp) {
		if (isHydrating) {
			var ssrFormState = workInProgressRoot.formState;
			if (null !== ssrFormState) {
				a: {
					var JSCompiler_inline_result = currentlyRenderingFiber;
					if (isHydrating) {
						if (nextHydratableInstance) {
							b: {
								var JSCompiler_inline_result$jscomp$0 = nextHydratableInstance;
								for (var inRootOrSingleton = rootOrSingletonContext; 8 !== JSCompiler_inline_result$jscomp$0.nodeType;) {
									if (!inRootOrSingleton) {
										JSCompiler_inline_result$jscomp$0 = null;
										break b;
									}
									JSCompiler_inline_result$jscomp$0 = getNextHydratable(JSCompiler_inline_result$jscomp$0.nextSibling);
									if (null === JSCompiler_inline_result$jscomp$0) {
										JSCompiler_inline_result$jscomp$0 = null;
										break b;
									}
								}
								inRootOrSingleton = JSCompiler_inline_result$jscomp$0.data;
								JSCompiler_inline_result$jscomp$0 = "F!" === inRootOrSingleton || "F" === inRootOrSingleton ? JSCompiler_inline_result$jscomp$0 : null;
							}
							if (JSCompiler_inline_result$jscomp$0) {
								nextHydratableInstance = getNextHydratable(JSCompiler_inline_result$jscomp$0.nextSibling);
								JSCompiler_inline_result = "F!" === JSCompiler_inline_result$jscomp$0.data;
								break a;
							}
						}
						throwOnHydrationMismatch(JSCompiler_inline_result);
					}
					JSCompiler_inline_result = !1;
				}
				JSCompiler_inline_result && (initialStateProp = ssrFormState[0]);
			}
		}
		ssrFormState = mountWorkInProgressHook();
		ssrFormState.memoizedState = ssrFormState.baseState = initialStateProp;
		JSCompiler_inline_result = {
			pending: null,
			lanes: 0,
			dispatch: null,
			lastRenderedReducer: actionStateReducer,
			lastRenderedState: initialStateProp
		};
		ssrFormState.queue = JSCompiler_inline_result;
		ssrFormState = dispatchSetState.bind(null, currentlyRenderingFiber, JSCompiler_inline_result);
		JSCompiler_inline_result.dispatch = ssrFormState;
		JSCompiler_inline_result = mountStateImpl(!1);
		inRootOrSingleton = dispatchOptimisticSetState.bind(null, currentlyRenderingFiber, !1, JSCompiler_inline_result.queue);
		JSCompiler_inline_result = mountWorkInProgressHook();
		JSCompiler_inline_result$jscomp$0 = {
			state: initialStateProp,
			dispatch: null,
			action,
			pending: null
		};
		JSCompiler_inline_result.queue = JSCompiler_inline_result$jscomp$0;
		ssrFormState = dispatchActionState.bind(null, currentlyRenderingFiber, JSCompiler_inline_result$jscomp$0, inRootOrSingleton, ssrFormState);
		JSCompiler_inline_result$jscomp$0.dispatch = ssrFormState;
		JSCompiler_inline_result.memoizedState = action;
		return [
			initialStateProp,
			ssrFormState,
			!1
		];
	}
	function updateActionState(action) {
		return updateActionStateImpl(updateWorkInProgressHook(), currentHook, action);
	}
	function updateActionStateImpl(stateHook, currentStateHook, action) {
		currentStateHook = updateReducerImpl(stateHook, currentStateHook, actionStateReducer)[0];
		stateHook = updateReducer(basicStateReducer)[0];
		if ("object" === typeof currentStateHook && null !== currentStateHook && "function" === typeof currentStateHook.then) try {
			var state = useThenable(currentStateHook);
		} catch (x) {
			if (x === SuspenseException) throw SuspenseActionException;
			throw x;
		}
		else state = currentStateHook;
		currentStateHook = updateWorkInProgressHook();
		var actionQueue = currentStateHook.queue, dispatch = actionQueue.dispatch;
		action !== currentStateHook.memoizedState && (currentlyRenderingFiber.flags |= 2048, pushSimpleEffect(9, { destroy: void 0 }, actionStateActionEffect.bind(null, actionQueue, action), null));
		return [
			state,
			dispatch,
			stateHook
		];
	}
	function actionStateActionEffect(actionQueue, action) {
		actionQueue.action = action;
	}
	function rerenderActionState(action) {
		var stateHook = updateWorkInProgressHook(), currentStateHook = currentHook;
		if (null !== currentStateHook) return updateActionStateImpl(stateHook, currentStateHook, action);
		updateWorkInProgressHook();
		stateHook = stateHook.memoizedState;
		currentStateHook = updateWorkInProgressHook();
		var dispatch = currentStateHook.queue.dispatch;
		currentStateHook.memoizedState = action;
		return [
			stateHook,
			dispatch,
			!1
		];
	}
	function pushSimpleEffect(tag, inst, create, deps) {
		tag = {
			tag,
			create,
			deps,
			inst,
			next: null
		};
		inst = currentlyRenderingFiber.updateQueue;
		null === inst && (inst = createFunctionComponentUpdateQueue(), currentlyRenderingFiber.updateQueue = inst);
		create = inst.lastEffect;
		null === create ? inst.lastEffect = tag.next = tag : (deps = create.next, create.next = tag, tag.next = deps, inst.lastEffect = tag);
		return tag;
	}
	function updateRef() {
		return updateWorkInProgressHook().memoizedState;
	}
	function mountEffectImpl(fiberFlags, hookFlags, create, deps) {
		var hook = mountWorkInProgressHook();
		currentlyRenderingFiber.flags |= fiberFlags;
		hook.memoizedState = pushSimpleEffect(1 | hookFlags, { destroy: void 0 }, create, void 0 === deps ? null : deps);
	}
	function updateEffectImpl(fiberFlags, hookFlags, create, deps) {
		var hook = updateWorkInProgressHook();
		deps = void 0 === deps ? null : deps;
		var inst = hook.memoizedState.inst;
		null !== currentHook && null !== deps && areHookInputsEqual(deps, currentHook.memoizedState.deps) ? hook.memoizedState = pushSimpleEffect(hookFlags, inst, create, deps) : (currentlyRenderingFiber.flags |= fiberFlags, hook.memoizedState = pushSimpleEffect(1 | hookFlags, inst, create, deps));
	}
	function mountEffect(create, deps) {
		mountEffectImpl(8390656, 8, create, deps);
	}
	function updateEffect(create, deps) {
		updateEffectImpl(2048, 8, create, deps);
	}
	function useEffectEventImpl(payload) {
		currentlyRenderingFiber.flags |= 4;
		var componentUpdateQueue = currentlyRenderingFiber.updateQueue;
		if (null === componentUpdateQueue) componentUpdateQueue = createFunctionComponentUpdateQueue(), currentlyRenderingFiber.updateQueue = componentUpdateQueue, componentUpdateQueue.events = [payload];
		else {
			var events = componentUpdateQueue.events;
			null === events ? componentUpdateQueue.events = [payload] : events.push(payload);
		}
	}
	function updateEvent(callback) {
		var ref = updateWorkInProgressHook().memoizedState;
		useEffectEventImpl({
			ref,
			nextImpl: callback
		});
		return function() {
			if (0 !== (executionContext & 2)) throw Error(formatProdErrorMessage(440));
			return ref.impl.apply(void 0, arguments);
		};
	}
	function updateInsertionEffect(create, deps) {
		return updateEffectImpl(4, 2, create, deps);
	}
	function updateLayoutEffect(create, deps) {
		return updateEffectImpl(4, 4, create, deps);
	}
	function imperativeHandleEffect(create, ref) {
		if ("function" === typeof ref) {
			create = create();
			var refCleanup = ref(create);
			return function() {
				"function" === typeof refCleanup ? refCleanup() : ref(null);
			};
		}
		if (null !== ref && void 0 !== ref) return create = create(), ref.current = create, function() {
			ref.current = null;
		};
	}
	function updateImperativeHandle(ref, create, deps) {
		deps = null !== deps && void 0 !== deps ? deps.concat([ref]) : null;
		updateEffectImpl(4, 4, imperativeHandleEffect.bind(null, create, ref), deps);
	}
	function mountDebugValue() {}
	function updateCallback(callback, deps) {
		var hook = updateWorkInProgressHook();
		deps = void 0 === deps ? null : deps;
		var prevState = hook.memoizedState;
		if (null !== deps && areHookInputsEqual(deps, prevState[1])) return prevState[0];
		hook.memoizedState = [callback, deps];
		return callback;
	}
	function updateMemo(nextCreate, deps) {
		var hook = updateWorkInProgressHook();
		deps = void 0 === deps ? null : deps;
		var prevState = hook.memoizedState;
		if (null !== deps && areHookInputsEqual(deps, prevState[1])) return prevState[0];
		prevState = nextCreate();
		if (shouldDoubleInvokeUserFnsInHooksDEV) {
			setIsStrictModeForDevtools(!0);
			try {
				nextCreate();
			} finally {
				setIsStrictModeForDevtools(!1);
			}
		}
		hook.memoizedState = [prevState, deps];
		return prevState;
	}
	function mountDeferredValueImpl(hook, value, initialValue) {
		if (void 0 === initialValue || 0 !== (renderLanes & 0x40000000) && 0 === (workInProgressRootRenderLanes & 261930)) return hook.memoizedState = value;
		hook.memoizedState = initialValue;
		hook = requestDeferredLane();
		currentlyRenderingFiber.lanes |= hook;
		workInProgressRootSkippedLanes |= hook;
		return initialValue;
	}
	function updateDeferredValueImpl(hook, prevValue, value, initialValue) {
		if (objectIs(value, prevValue)) return value;
		if (null !== currentTreeHiddenStackCursor.current) return hook = mountDeferredValueImpl(hook, value, initialValue), objectIs(hook, prevValue) || (didReceiveUpdate = !0), hook;
		if (0 === (renderLanes & 106) || 0 !== (renderLanes & 0x40000000) && 0 === (workInProgressRootRenderLanes & 261930)) return didReceiveUpdate = !0, hook.memoizedState = value;
		hook = requestDeferredLane();
		currentlyRenderingFiber.lanes |= hook;
		workInProgressRootSkippedLanes |= hook;
		return prevValue;
	}
	function startTransition(fiber, queue, pendingState, finishedState, callback) {
		var previousPriority = ReactDOMSharedInternals.p;
		ReactDOMSharedInternals.p = 0 !== previousPriority && 8 > previousPriority ? previousPriority : 8;
		var prevTransition = ReactSharedInternals.T, currentTransition = {};
		currentTransition.types = null !== prevTransition ? prevTransition.types : null;
		ReactSharedInternals.T = currentTransition;
		dispatchOptimisticSetState(fiber, !1, queue, pendingState);
		try {
			var returnValue = callback(), onStartTransitionFinish = ReactSharedInternals.S;
			null !== onStartTransitionFinish && onStartTransitionFinish(currentTransition, returnValue);
			if (null !== returnValue && "object" === typeof returnValue && "function" === typeof returnValue.then) dispatchSetStateInternal(fiber, queue, chainThenableValue(returnValue, finishedState), requestUpdateLane(fiber));
			else dispatchSetStateInternal(fiber, queue, finishedState, requestUpdateLane(fiber));
		} catch (error) {
			dispatchSetStateInternal(fiber, queue, {
				then: function() {},
				status: "rejected",
				reason: error
			}, requestUpdateLane());
		} finally {
			ReactDOMSharedInternals.p = previousPriority, null !== prevTransition && null !== currentTransition.types && (prevTransition.types = currentTransition.types), ReactSharedInternals.T = prevTransition;
		}
	}
	function noop() {}
	function startHostTransition(formFiber, pendingState, action, formData) {
		if (5 !== formFiber.tag) throw Error(formatProdErrorMessage(476));
		startTransition(formFiber, ensureFormComponentIsStateful(formFiber).queue, pendingState, sharedNotPendingObject, null === action ? noop : function() {
			requestFormReset$1(formFiber);
			return action(formData);
		});
	}
	function ensureFormComponentIsStateful(formFiber) {
		var existingStateHook = formFiber.memoizedState;
		if (null !== existingStateHook) return existingStateHook;
		existingStateHook = {
			memoizedState: sharedNotPendingObject,
			baseState: sharedNotPendingObject,
			baseQueue: null,
			queue: {
				pending: null,
				lanes: 0,
				dispatch: null,
				lastRenderedReducer: basicStateReducer,
				lastRenderedState: sharedNotPendingObject
			},
			next: null
		};
		var initialResetState = {};
		existingStateHook.next = {
			memoizedState: initialResetState,
			baseState: initialResetState,
			baseQueue: null,
			queue: {
				pending: null,
				lanes: 0,
				dispatch: null,
				lastRenderedReducer: basicStateReducer,
				lastRenderedState: initialResetState
			},
			next: null
		};
		formFiber.memoizedState = existingStateHook;
		formFiber = formFiber.alternate;
		null !== formFiber && (formFiber.memoizedState = existingStateHook);
		return existingStateHook;
	}
	function requestFormReset$1(formFiber) {
		var stateHook = ensureFormComponentIsStateful(formFiber);
		null === stateHook.next && (stateHook = formFiber.alternate.memoizedState);
		dispatchSetStateInternal(formFiber, stateHook.next.queue, {}, requestUpdateLane());
	}
	function useHostTransitionStatus() {
		return readContext(HostTransitionContext);
	}
	function updateId() {
		return updateWorkInProgressHook().memoizedState;
	}
	function updateRefresh() {
		return updateWorkInProgressHook().memoizedState;
	}
	function refreshCache(fiber) {
		for (var provider = fiber.return; null !== provider;) {
			switch (provider.tag) {
				case 24:
				case 3:
					var lane = requestUpdateLane();
					fiber = createUpdate(lane);
					var root$73 = enqueueUpdate(provider, fiber, lane);
					null !== root$73 && (scheduleUpdateOnFiber(root$73, provider, lane), entangleTransitions(root$73, provider, lane));
					provider = { cache: createCache() };
					fiber.payload = provider;
					return;
			}
			provider = provider.return;
		}
	}
	function dispatchReducerAction(fiber, queue, action) {
		var lane = requestUpdateLane();
		action = {
			lane,
			revertLane: 0,
			gesture: null,
			action,
			hasEagerState: !1,
			eagerState: null,
			next: null
		};
		isRenderPhaseUpdate(fiber) ? enqueueRenderPhaseUpdate(queue, action) : (action = enqueueConcurrentHookUpdate(fiber, queue, action, lane), null !== action && (scheduleUpdateOnFiber(action, fiber, lane), entangleTransitionUpdate(action, queue, lane)));
	}
	function dispatchSetState(fiber, queue, action) {
		dispatchSetStateInternal(fiber, queue, action, requestUpdateLane());
	}
	function dispatchSetStateInternal(fiber, queue, action, lane) {
		var update = {
			lane,
			revertLane: 0,
			gesture: null,
			action,
			hasEagerState: !1,
			eagerState: null,
			next: null
		};
		if (isRenderPhaseUpdate(fiber)) enqueueRenderPhaseUpdate(queue, update);
		else {
			var alternate = fiber.alternate;
			if (0 === fiber.lanes && (null === alternate || 0 === alternate.lanes) && (alternate = queue.lastRenderedReducer, null !== alternate)) try {
				var currentState = queue.lastRenderedState, eagerState = alternate(currentState, action);
				update.hasEagerState = !0;
				update.eagerState = eagerState;
				if (objectIs(eagerState, currentState)) return enqueueUpdate$1(fiber, queue, update, 0), null === workInProgressRoot && finishQueueingConcurrentUpdates(), !1;
			} catch (error) {}
			action = enqueueConcurrentHookUpdate(fiber, queue, update, lane);
			if (null !== action) return scheduleUpdateOnFiber(action, fiber, lane), entangleTransitionUpdate(action, queue, lane), !0;
		}
		return !1;
	}
	function dispatchOptimisticSetState(fiber, throwIfDuringRender, queue, action) {
		action = {
			lane: 2,
			revertLane: requestTransitionLane(),
			gesture: null,
			action,
			hasEagerState: !1,
			eagerState: null,
			next: null
		};
		if (isRenderPhaseUpdate(fiber)) {
			if (throwIfDuringRender) throw Error(formatProdErrorMessage(479));
		} else throwIfDuringRender = enqueueConcurrentHookUpdate(fiber, queue, action, 2), null !== throwIfDuringRender && scheduleUpdateOnFiber(throwIfDuringRender, fiber, 2);
	}
	function isRenderPhaseUpdate(fiber) {
		var alternate = fiber.alternate;
		return fiber === currentlyRenderingFiber || null !== alternate && alternate === currentlyRenderingFiber;
	}
	function enqueueRenderPhaseUpdate(queue, update) {
		didScheduleRenderPhaseUpdateDuringThisPass = didScheduleRenderPhaseUpdate = !0;
		var pending = queue.pending;
		null === pending ? update.next = update : (update.next = pending.next, pending.next = update);
		queue.pending = update;
	}
	function entangleTransitionUpdate(root, queue, lane) {
		if (0 !== (lane & 4194048)) {
			var queueLanes = queue.lanes;
			queueLanes &= root.pendingLanes;
			lane |= queueLanes;
			queue.lanes = lane;
			markRootEntangled(root, lane);
		}
	}
	var ContextOnlyDispatcher = {
		readContext,
		use,
		useCallback: throwInvalidHookError,
		useContext: throwInvalidHookError,
		useEffect: throwInvalidHookError,
		useImperativeHandle: throwInvalidHookError,
		useLayoutEffect: throwInvalidHookError,
		useInsertionEffect: throwInvalidHookError,
		useMemo: throwInvalidHookError,
		useReducer: throwInvalidHookError,
		useRef: throwInvalidHookError,
		useState: throwInvalidHookError,
		useDebugValue: throwInvalidHookError,
		useDeferredValue: throwInvalidHookError,
		useTransition: throwInvalidHookError,
		useSyncExternalStore: throwInvalidHookError,
		useId: throwInvalidHookError,
		useHostTransitionStatus: throwInvalidHookError,
		useFormState: throwInvalidHookError,
		useActionState: throwInvalidHookError,
		useOptimistic: throwInvalidHookError,
		useMemoCache: throwInvalidHookError,
		useCacheRefresh: throwInvalidHookError,
		useEffectEvent: throwInvalidHookError
	};
	var HooksDispatcherOnMount = {
		readContext,
		use,
		useCallback: function(callback, deps) {
			mountWorkInProgressHook().memoizedState = [callback, void 0 === deps ? null : deps];
			return callback;
		},
		useContext: readContext,
		useEffect: mountEffect,
		useImperativeHandle: function(ref, create, deps) {
			deps = null !== deps && void 0 !== deps ? deps.concat([ref]) : null;
			mountEffectImpl(4194308, 4, imperativeHandleEffect.bind(null, create, ref), deps);
		},
		useLayoutEffect: function(create, deps) {
			return mountEffectImpl(4194308, 4, create, deps);
		},
		useInsertionEffect: function(create, deps) {
			mountEffectImpl(4, 2, create, deps);
		},
		useMemo: function(nextCreate, deps) {
			var hook = mountWorkInProgressHook();
			deps = void 0 === deps ? null : deps;
			var nextValue = nextCreate();
			if (shouldDoubleInvokeUserFnsInHooksDEV) {
				setIsStrictModeForDevtools(!0);
				try {
					nextCreate();
				} finally {
					setIsStrictModeForDevtools(!1);
				}
			}
			hook.memoizedState = [nextValue, deps];
			return nextValue;
		},
		useReducer: function(reducer, initialArg, init) {
			var hook = mountWorkInProgressHook();
			if (void 0 !== init) {
				var initialState = init(initialArg);
				if (shouldDoubleInvokeUserFnsInHooksDEV) {
					setIsStrictModeForDevtools(!0);
					try {
						init(initialArg);
					} finally {
						setIsStrictModeForDevtools(!1);
					}
				}
			} else initialState = initialArg;
			hook.memoizedState = hook.baseState = initialState;
			reducer = {
				pending: null,
				lanes: 0,
				dispatch: null,
				lastRenderedReducer: reducer,
				lastRenderedState: initialState
			};
			hook.queue = reducer;
			reducer = reducer.dispatch = dispatchReducerAction.bind(null, currentlyRenderingFiber, reducer);
			return [hook.memoizedState, reducer];
		},
		useRef: function(initialValue) {
			var hook = mountWorkInProgressHook();
			initialValue = { current: initialValue };
			return hook.memoizedState = initialValue;
		},
		useState: function(initialState) {
			initialState = mountStateImpl(initialState);
			var queue = initialState.queue, dispatch = dispatchSetState.bind(null, currentlyRenderingFiber, queue);
			queue.dispatch = dispatch;
			return [initialState.memoizedState, dispatch];
		},
		useDebugValue: mountDebugValue,
		useDeferredValue: function(value, initialValue) {
			return mountDeferredValueImpl(mountWorkInProgressHook(), value, initialValue);
		},
		useTransition: function() {
			var stateHook = mountStateImpl(!1);
			stateHook = startTransition.bind(null, currentlyRenderingFiber, stateHook.queue, !0, !1);
			mountWorkInProgressHook().memoizedState = stateHook;
			return [!1, stateHook];
		},
		useSyncExternalStore: function(subscribe, getSnapshot, getServerSnapshot) {
			var fiber = currentlyRenderingFiber, hook = mountWorkInProgressHook();
			if (isHydrating) {
				if (void 0 === getServerSnapshot) throw Error(formatProdErrorMessage(407));
				getServerSnapshot = getServerSnapshot();
			} else {
				getServerSnapshot = getSnapshot();
				if (null === workInProgressRoot) throw Error(formatProdErrorMessage(349));
				0 !== (workInProgressRootRenderLanes & 127) || pushStoreConsistencyCheck(fiber, getSnapshot, getServerSnapshot);
			}
			hook.memoizedState = getServerSnapshot;
			var inst = {
				value: getServerSnapshot,
				getSnapshot
			};
			hook.queue = inst;
			mountEffect(subscribeToStore.bind(null, fiber, inst, subscribe), [subscribe]);
			fiber.flags |= 2048;
			pushSimpleEffect(9, { destroy: void 0 }, updateStoreInstance.bind(null, fiber, inst, getServerSnapshot, getSnapshot), null);
			return getServerSnapshot;
		},
		useId: function() {
			var hook = mountWorkInProgressHook(), identifierPrefix = workInProgressRoot.identifierPrefix;
			if (isHydrating) {
				var JSCompiler_inline_result = treeContextOverflow;
				var idWithLeadingBit = treeContextId;
				JSCompiler_inline_result = (idWithLeadingBit & ~(1 << 32 - clz32(idWithLeadingBit) - 1)).toString(32) + JSCompiler_inline_result;
				identifierPrefix = "_" + identifierPrefix + "R_" + JSCompiler_inline_result;
				JSCompiler_inline_result = localIdCounter++;
				0 < JSCompiler_inline_result && (identifierPrefix += "H" + JSCompiler_inline_result.toString(32));
				identifierPrefix += "_";
			} else JSCompiler_inline_result = globalClientIdCounter++, identifierPrefix = "_" + identifierPrefix + "r_" + JSCompiler_inline_result.toString(32) + "_";
			return hook.memoizedState = identifierPrefix;
		},
		useHostTransitionStatus,
		useFormState: mountActionState,
		useActionState: mountActionState,
		useOptimistic: function(passthrough) {
			var hook = mountWorkInProgressHook();
			hook.memoizedState = hook.baseState = passthrough;
			var queue = {
				pending: null,
				lanes: 0,
				dispatch: null,
				lastRenderedReducer: null,
				lastRenderedState: null
			};
			hook.queue = queue;
			hook = dispatchOptimisticSetState.bind(null, currentlyRenderingFiber, !0, queue);
			queue.dispatch = hook;
			return [passthrough, hook];
		},
		useMemoCache,
		useCacheRefresh: function() {
			return mountWorkInProgressHook().memoizedState = refreshCache.bind(null, currentlyRenderingFiber);
		},
		useEffectEvent: function(callback) {
			var hook = mountWorkInProgressHook(), ref = { impl: callback };
			hook.memoizedState = ref;
			return function() {
				if (0 !== (executionContext & 2)) throw Error(formatProdErrorMessage(440));
				return ref.impl.apply(void 0, arguments);
			};
		}
	};
	var HooksDispatcherOnUpdate = {
		readContext,
		use,
		useCallback: updateCallback,
		useContext: readContext,
		useEffect: updateEffect,
		useImperativeHandle: updateImperativeHandle,
		useInsertionEffect: updateInsertionEffect,
		useLayoutEffect: updateLayoutEffect,
		useMemo: updateMemo,
		useReducer: updateReducer,
		useRef: updateRef,
		useState: function() {
			return updateReducer(basicStateReducer);
		},
		useDebugValue: mountDebugValue,
		useDeferredValue: function(value, initialValue) {
			return updateDeferredValueImpl(updateWorkInProgressHook(), currentHook.memoizedState, value, initialValue);
		},
		useTransition: function() {
			var booleanOrThenable = updateReducer(basicStateReducer)[0], start = updateWorkInProgressHook().memoizedState;
			return ["boolean" === typeof booleanOrThenable ? booleanOrThenable : useThenable(booleanOrThenable), start];
		},
		useSyncExternalStore: updateSyncExternalStore,
		useId: updateId,
		useHostTransitionStatus,
		useFormState: updateActionState,
		useActionState: updateActionState,
		useOptimistic: function(passthrough, reducer) {
			return updateOptimisticImpl(updateWorkInProgressHook(), currentHook, passthrough, reducer);
		},
		useMemoCache,
		useCacheRefresh: updateRefresh,
		useEffectEvent: updateEvent
	};
	var HooksDispatcherOnRerender = {
		readContext,
		use,
		useCallback: updateCallback,
		useContext: readContext,
		useEffect: updateEffect,
		useImperativeHandle: updateImperativeHandle,
		useInsertionEffect: updateInsertionEffect,
		useLayoutEffect: updateLayoutEffect,
		useMemo: updateMemo,
		useReducer: rerenderReducer,
		useRef: updateRef,
		useState: function() {
			return rerenderReducer(basicStateReducer);
		},
		useDebugValue: mountDebugValue,
		useDeferredValue: function(value, initialValue) {
			var hook = updateWorkInProgressHook();
			return null === currentHook ? mountDeferredValueImpl(hook, value, initialValue) : updateDeferredValueImpl(hook, currentHook.memoizedState, value, initialValue);
		},
		useTransition: function() {
			var booleanOrThenable = rerenderReducer(basicStateReducer)[0], start = updateWorkInProgressHook().memoizedState;
			return ["boolean" === typeof booleanOrThenable ? booleanOrThenable : useThenable(booleanOrThenable), start];
		},
		useSyncExternalStore: updateSyncExternalStore,
		useId: updateId,
		useHostTransitionStatus,
		useFormState: rerenderActionState,
		useActionState: rerenderActionState,
		useOptimistic: function(passthrough, reducer) {
			var hook = updateWorkInProgressHook();
			if (null !== currentHook) return updateOptimisticImpl(hook, currentHook, passthrough, reducer);
			hook.baseState = passthrough;
			return [passthrough, hook.queue.dispatch];
		},
		useMemoCache,
		useCacheRefresh: updateRefresh,
		useEffectEvent: updateEvent
	};
	function applyDerivedStateFromProps(workInProgress, ctor, getDerivedStateFromProps, nextProps) {
		ctor = workInProgress.memoizedState;
		getDerivedStateFromProps = getDerivedStateFromProps(nextProps, ctor);
		getDerivedStateFromProps = null === getDerivedStateFromProps || void 0 === getDerivedStateFromProps ? ctor : assign({}, ctor, getDerivedStateFromProps);
		workInProgress.memoizedState = getDerivedStateFromProps;
		0 === workInProgress.lanes && (workInProgress.updateQueue.baseState = getDerivedStateFromProps);
	}
	var classComponentUpdater = {
		enqueueSetState: function(inst, payload, callback) {
			inst = inst._reactInternals;
			var lane = requestUpdateLane(), update = createUpdate(lane);
			update.payload = payload;
			void 0 !== callback && null !== callback && (update.callback = callback);
			payload = enqueueUpdate(inst, update, lane);
			null !== payload && (scheduleUpdateOnFiber(payload, inst, lane), entangleTransitions(payload, inst, lane));
		},
		enqueueReplaceState: function(inst, payload, callback) {
			inst = inst._reactInternals;
			var lane = requestUpdateLane(), update = createUpdate(lane);
			update.tag = 1;
			update.payload = payload;
			void 0 !== callback && null !== callback && (update.callback = callback);
			payload = enqueueUpdate(inst, update, lane);
			null !== payload && (scheduleUpdateOnFiber(payload, inst, lane), entangleTransitions(payload, inst, lane));
		},
		enqueueForceUpdate: function(inst, callback) {
			inst = inst._reactInternals;
			var lane = requestUpdateLane(), update = createUpdate(lane);
			update.tag = 2;
			void 0 !== callback && null !== callback && (update.callback = callback);
			callback = enqueueUpdate(inst, update, lane);
			null !== callback && (scheduleUpdateOnFiber(callback, inst, lane), entangleTransitions(callback, inst, lane));
		}
	};
	function checkShouldComponentUpdate(workInProgress, ctor, oldProps, newProps, oldState, newState, nextContext) {
		workInProgress = workInProgress.stateNode;
		return "function" === typeof workInProgress.shouldComponentUpdate ? workInProgress.shouldComponentUpdate(newProps, newState, nextContext) : ctor.prototype && ctor.prototype.isPureReactComponent ? !shallowEqual(oldProps, newProps) || !shallowEqual(oldState, newState) : !0;
	}
	function callComponentWillReceiveProps(workInProgress, instance, newProps, nextContext) {
		workInProgress = instance.state;
		"function" === typeof instance.componentWillReceiveProps && instance.componentWillReceiveProps(newProps, nextContext);
		"function" === typeof instance.UNSAFE_componentWillReceiveProps && instance.UNSAFE_componentWillReceiveProps(newProps, nextContext);
		instance.state !== workInProgress && classComponentUpdater.enqueueReplaceState(instance, instance.state, null);
	}
	function resolveClassComponentProps(Component, baseProps) {
		var newProps = baseProps;
		if ("ref" in baseProps) {
			newProps = {};
			for (var propName in baseProps) "ref" !== propName && (newProps[propName] = baseProps[propName]);
		}
		if (Component = Component.defaultProps) {
			newProps === baseProps && (newProps = assign({}, newProps));
			for (var propName$77 in Component) void 0 === newProps[propName$77] && (newProps[propName$77] = Component[propName$77]);
		}
		return newProps;
	}
	function defaultOnUncaughtError(error) {
		reportGlobalError(error);
	}
	function defaultOnCaughtError(error) {
		console.error(error);
	}
	function defaultOnRecoverableError(error) {
		reportGlobalError(error);
	}
	function logUncaughtError(root, errorInfo) {
		try {
			(0, root.onUncaughtError)(errorInfo.value, { componentStack: errorInfo.stack });
		} catch (e$78) {
			setTimeout(function() {
				throw e$78;
			});
		}
	}
	function logCaughtError(root, boundary, errorInfo) {
		try {
			(0, root.onCaughtError)(errorInfo.value, {
				componentStack: errorInfo.stack,
				errorBoundary: 1 === boundary.tag ? boundary.stateNode : null
			});
		} catch (e$79) {
			setTimeout(function() {
				throw e$79;
			});
		}
	}
	function createRootErrorUpdate(root, errorInfo, lane) {
		lane = createUpdate(lane);
		lane.tag = 3;
		lane.payload = { element: null };
		lane.callback = function() {
			logUncaughtError(root, errorInfo);
		};
		return lane;
	}
	function createClassErrorUpdate(lane) {
		lane = createUpdate(lane);
		lane.tag = 3;
		return lane;
	}
	function initializeClassErrorUpdate(update, root, fiber, errorInfo) {
		var getDerivedStateFromError = fiber.type.getDerivedStateFromError;
		if ("function" === typeof getDerivedStateFromError) {
			var error = errorInfo.value;
			update.payload = function() {
				return getDerivedStateFromError(error);
			};
			update.callback = function() {
				logCaughtError(root, fiber, errorInfo);
			};
		}
		var inst = fiber.stateNode;
		null !== inst && "function" === typeof inst.componentDidCatch && (update.callback = function() {
			logCaughtError(root, fiber, errorInfo);
			"function" !== typeof getDerivedStateFromError && (null === legacyErrorBoundariesThatAlreadyFailed ? legacyErrorBoundariesThatAlreadyFailed = /* @__PURE__ */ new Set([this]) : legacyErrorBoundariesThatAlreadyFailed.add(this));
			var stack = errorInfo.stack;
			this.componentDidCatch(errorInfo.value, { componentStack: null !== stack ? stack : "" });
		});
	}
	function throwException(root, returnFiber, sourceFiber, value, rootRenderLanes) {
		sourceFiber.flags |= 32768;
		if (null !== value && "object" === typeof value && "function" === typeof value.then) {
			returnFiber = sourceFiber.alternate;
			null !== returnFiber && propagateParentContextChanges(returnFiber, sourceFiber, rootRenderLanes, !0);
			sourceFiber = suspenseHandlerStackCursor.current;
			if (null !== sourceFiber) {
				switch (sourceFiber.tag) {
					case 31:
					case 13:
					case 19: return null === shellBoundary ? renderDidSuspendDelayIfPossible() : null === sourceFiber.alternate && 0 === workInProgressRootExitStatus && (workInProgressRootExitStatus = 3), sourceFiber.flags &= -257, sourceFiber.flags |= 65536, sourceFiber.lanes = rootRenderLanes, value === noopSuspenseyCommitThenable ? sourceFiber.flags |= 16384 : (returnFiber = sourceFiber.updateQueue, null === returnFiber ? sourceFiber.updateQueue = /* @__PURE__ */ new Set([value]) : returnFiber.add(value), attachPingListener(root, value, rootRenderLanes)), !1;
					case 22: return sourceFiber.flags |= 65536, value === noopSuspenseyCommitThenable ? sourceFiber.flags |= 16384 : (returnFiber = sourceFiber.updateQueue, null === returnFiber ? (returnFiber = {
						transitions: null,
						markerInstances: null,
						retryQueue: /* @__PURE__ */ new Set([value])
					}, sourceFiber.updateQueue = returnFiber) : (sourceFiber = returnFiber.retryQueue, null === sourceFiber ? returnFiber.retryQueue = /* @__PURE__ */ new Set([value]) : sourceFiber.add(value)), attachPingListener(root, value, rootRenderLanes)), !1;
				}
				throw Error(formatProdErrorMessage(435, sourceFiber.tag));
			}
			attachPingListener(root, value, rootRenderLanes);
			renderDidSuspendDelayIfPossible();
			return !1;
		}
		if (isHydrating) return returnFiber = suspenseHandlerStackCursor.current, null !== returnFiber ? (0 === (returnFiber.flags & 65536) && (returnFiber.flags |= 256), returnFiber.flags |= 65536, returnFiber.lanes = rootRenderLanes, value !== HydrationMismatchException && (root = Error(formatProdErrorMessage(422), { cause: value }), queueHydrationError(createCapturedValueAtFiber(root, sourceFiber)))) : (value !== HydrationMismatchException && (returnFiber = Error(formatProdErrorMessage(423), { cause: value }), queueHydrationError(createCapturedValueAtFiber(returnFiber, sourceFiber))), root = root.current.alternate, root.flags |= 65536, rootRenderLanes &= -rootRenderLanes, root.lanes |= rootRenderLanes, value = createCapturedValueAtFiber(value, sourceFiber), rootRenderLanes = createRootErrorUpdate(root.stateNode, value, rootRenderLanes), enqueueCapturedUpdate(root, rootRenderLanes), 4 !== workInProgressRootExitStatus && (workInProgressRootExitStatus = 2)), !1;
		var wrapperError = Error(formatProdErrorMessage(520), { cause: value });
		wrapperError = createCapturedValueAtFiber(wrapperError, sourceFiber);
		null === workInProgressRootConcurrentErrors ? workInProgressRootConcurrentErrors = [wrapperError] : workInProgressRootConcurrentErrors.push(wrapperError);
		4 !== workInProgressRootExitStatus && (workInProgressRootExitStatus = 2);
		if (null === returnFiber) return !0;
		value = createCapturedValueAtFiber(value, sourceFiber);
		sourceFiber = returnFiber;
		do {
			switch (sourceFiber.tag) {
				case 3: return sourceFiber.flags |= 65536, root = rootRenderLanes & -rootRenderLanes, sourceFiber.lanes |= root, root = createRootErrorUpdate(sourceFiber.stateNode, value, root), enqueueCapturedUpdate(sourceFiber, root), !1;
				case 1:
					returnFiber = sourceFiber.type;
					wrapperError = sourceFiber.stateNode;
					if (0 === (sourceFiber.flags & 128) && ("function" === typeof returnFiber.getDerivedStateFromError || null !== wrapperError && "function" === typeof wrapperError.componentDidCatch && (null === legacyErrorBoundariesThatAlreadyFailed || !legacyErrorBoundariesThatAlreadyFailed.has(wrapperError)))) return sourceFiber.flags |= 65536, rootRenderLanes &= -rootRenderLanes, sourceFiber.lanes |= rootRenderLanes, rootRenderLanes = createClassErrorUpdate(rootRenderLanes), initializeClassErrorUpdate(rootRenderLanes, root, sourceFiber, value), enqueueCapturedUpdate(sourceFiber, rootRenderLanes), !1;
					break;
				case 22: if (null !== sourceFiber.memoizedState) return sourceFiber.flags |= 65536, !1;
			}
			sourceFiber = sourceFiber.return;
		} while (null !== sourceFiber);
		return !1;
	}
	var SelectiveHydrationException = Error(formatProdErrorMessage(461));
	var didReceiveUpdate = !1;
	function reconcileChildren(current, workInProgress, nextChildren, renderLanes) {
		workInProgress.child = null === current ? mountChildFibers(workInProgress, null, nextChildren, renderLanes) : reconcileChildFibers(workInProgress, current.child, nextChildren, renderLanes);
	}
	function updateForwardRef(current, workInProgress, Component, nextProps, renderLanes) {
		Component = Component.render;
		var ref = workInProgress.ref;
		if ("ref" in nextProps) {
			var propsWithoutRef = {};
			for (var key in nextProps) "ref" !== key && (propsWithoutRef[key] = nextProps[key]);
		} else propsWithoutRef = nextProps;
		prepareToReadContext(workInProgress);
		nextProps = renderWithHooks(current, workInProgress, Component, propsWithoutRef, ref, renderLanes);
		key = checkDidRenderIdHook();
		if (null !== current && !didReceiveUpdate) return bailoutHooks(current, workInProgress, renderLanes), bailoutOnAlreadyFinishedWork(current, workInProgress, renderLanes);
		isHydrating && key && pushMaterializedTreeId(workInProgress);
		workInProgress.flags |= 1;
		reconcileChildren(current, workInProgress, nextProps, renderLanes);
		return workInProgress.child;
	}
	function updateMemoComponent(current, workInProgress, Component, nextProps, renderLanes) {
		if (null === current) {
			var type = Component.type;
			if ("function" === typeof type && !shouldConstruct(type) && void 0 === type.defaultProps && null === Component.compare) return workInProgress.tag = 15, workInProgress.type = type, updateSimpleMemoComponent(current, workInProgress, type, nextProps, renderLanes);
			current = createFiberFromTypeAndProps(Component.type, null, nextProps, workInProgress, workInProgress.mode, renderLanes);
			current.ref = workInProgress.ref;
			current.return = workInProgress;
			return workInProgress.child = current;
		}
		type = current.child;
		if (!checkScheduledUpdateOrContext(current, renderLanes)) {
			var prevProps = type.memoizedProps;
			Component = Component.compare;
			Component = null !== Component ? Component : shallowEqual;
			if (Component(prevProps, nextProps) && current.ref === workInProgress.ref) return bailoutOnAlreadyFinishedWork(current, workInProgress, renderLanes);
		}
		workInProgress.flags |= 1;
		current = createWorkInProgress(type, nextProps);
		current.ref = workInProgress.ref;
		current.return = workInProgress;
		return workInProgress.child = current;
	}
	function updateSimpleMemoComponent(current, workInProgress, Component, nextProps, renderLanes) {
		if (null !== current) {
			var prevProps = current.memoizedProps;
			if (shallowEqual(prevProps, nextProps) && current.ref === workInProgress.ref) if (didReceiveUpdate = !1, workInProgress.pendingProps = nextProps = prevProps, checkScheduledUpdateOrContext(current, renderLanes)) 0 !== (current.flags & 131072) && (didReceiveUpdate = !0);
			else return workInProgress.lanes = current.lanes, bailoutOnAlreadyFinishedWork(current, workInProgress, renderLanes);
		}
		return updateFunctionComponent(current, workInProgress, Component, nextProps, renderLanes);
	}
	function updateOffscreenComponent(current, workInProgress, renderLanes, nextProps) {
		var nextChildren = nextProps.children, prevState = null !== current ? current.memoizedState : null;
		null === current && null === workInProgress.stateNode && (workInProgress.stateNode = {
			_visibility: 1,
			_pendingMarkers: null,
			_retryCache: null,
			_transitions: null
		});
		if ("hidden" === nextProps.mode) {
			if (0 !== (workInProgress.flags & 128)) {
				prevState = null !== prevState ? prevState.baseLanes | renderLanes : renderLanes;
				if (null !== current) {
					nextProps = workInProgress.child = current.child;
					for (nextChildren = 0; null !== nextProps;) nextChildren = nextChildren | nextProps.lanes | nextProps.childLanes, nextProps = nextProps.sibling;
					nextProps = nextChildren & ~prevState;
				} else nextProps = 0, workInProgress.child = null;
				return deferHiddenOffscreenComponent(current, workInProgress, prevState, renderLanes, nextProps);
			}
			if (0 !== (renderLanes & 536870912)) workInProgress.memoizedState = {
				baseLanes: 0,
				cachePool: null
			}, null !== current && pushTransition(workInProgress, null !== prevState ? prevState.cachePool : null), null !== prevState ? pushHiddenContext(workInProgress, prevState) : reuseHiddenContextOnStack(), pushOffscreenSuspenseHandler(workInProgress);
			else return nextProps = workInProgress.lanes = 536870912, deferHiddenOffscreenComponent(current, workInProgress, null !== prevState ? prevState.baseLanes | renderLanes : renderLanes, renderLanes, nextProps);
		} else null !== prevState ? (pushTransition(workInProgress, prevState.cachePool), pushHiddenContext(workInProgress, prevState), reuseSuspenseHandlerOnStack(), workInProgress.memoizedState = null) : (null !== current && pushTransition(workInProgress, null), reuseHiddenContextOnStack(), reuseSuspenseHandlerOnStack());
		reconcileChildren(current, workInProgress, nextChildren, renderLanes);
		return workInProgress.child;
	}
	function bailoutOffscreenComponent(current, workInProgress) {
		null !== current && 22 === current.tag || null !== workInProgress.stateNode || (workInProgress.stateNode = {
			_visibility: 1,
			_pendingMarkers: null,
			_retryCache: null,
			_transitions: null
		});
		return workInProgress.sibling;
	}
	function deferHiddenOffscreenComponent(current, workInProgress, nextBaseLanes, renderLanes, remainingChildLanes) {
		var JSCompiler_inline_result = peekCacheFromPool();
		JSCompiler_inline_result = null === JSCompiler_inline_result ? null : {
			parent: CacheContext._currentValue,
			pool: JSCompiler_inline_result
		};
		workInProgress.memoizedState = {
			baseLanes: nextBaseLanes,
			cachePool: JSCompiler_inline_result
		};
		null !== current && pushTransition(workInProgress, null);
		reuseHiddenContextOnStack();
		pushOffscreenSuspenseHandler(workInProgress);
		null !== current && propagateParentContextChanges(current, workInProgress, renderLanes, !0);
		workInProgress.childLanes = remainingChildLanes;
		return null;
	}
	function mountActivityChildren(workInProgress, nextProps) {
		nextProps = mountWorkInProgressOffscreenFiber({
			mode: nextProps.mode,
			children: nextProps.children
		}, workInProgress.mode);
		nextProps.ref = workInProgress.ref;
		workInProgress.child = nextProps;
		nextProps.return = workInProgress;
		return nextProps;
	}
	function retryActivityComponentWithoutHydrating(current, workInProgress, renderLanes) {
		reconcileChildFibers(workInProgress, current.child, null, renderLanes);
		current = mountActivityChildren(workInProgress, workInProgress.pendingProps);
		current.flags |= 2;
		popSuspenseHandler(workInProgress);
		workInProgress.memoizedState = null;
		return current;
	}
	function updateActivityComponent(current, workInProgress, renderLanes) {
		var nextProps = workInProgress.pendingProps, didSuspend = 0 !== (workInProgress.flags & 128);
		workInProgress.flags &= -129;
		if (null === current) {
			if (isHydrating) {
				if ("hidden" === nextProps.mode) return current = mountActivityChildren(workInProgress, nextProps), workInProgress.lanes = 536870912, current.memoizedState = {
					baseLanes: 0,
					cachePool: null
				}, bailoutOffscreenComponent(null, current);
				pushDehydratedActivitySuspenseHandler(workInProgress);
				(current = nextHydratableInstance) ? (current = canHydrateHydrationBoundary(current, rootOrSingletonContext), current = null !== current && "&" === current.data ? current : null, null !== current && (workInProgress.memoizedState = {
					dehydrated: current,
					treeContext: null !== treeContextProvider ? {
						id: treeContextId,
						overflow: treeContextOverflow
					} : null,
					retryLane: 536870912,
					hydrationErrors: null
				}, renderLanes = createFiberFromDehydratedFragment(current), renderLanes.return = workInProgress, workInProgress.child = renderLanes, hydrationParentFiber = workInProgress, nextHydratableInstance = null)) : current = null;
				if (null === current) throw throwOnHydrationMismatch(workInProgress);
				workInProgress.lanes = 536870912;
				return null;
			}
			return mountActivityChildren(workInProgress, nextProps);
		}
		var prevState = current.memoizedState;
		if (null !== prevState) {
			var dehydrated = prevState.dehydrated;
			pushDehydratedActivitySuspenseHandler(workInProgress);
			if (didSuspend) if (workInProgress.flags & 256) workInProgress.flags &= -257, workInProgress = retryActivityComponentWithoutHydrating(current, workInProgress, renderLanes);
			else if (null !== workInProgress.memoizedState) workInProgress.child = current.child, workInProgress.flags |= 128, workInProgress = null;
			else throw Error(formatProdErrorMessage(558));
			else if (didReceiveUpdate || propagateParentContextChanges(current, workInProgress, renderLanes, !1), didSuspend = 0 !== (renderLanes & current.childLanes), didReceiveUpdate || didSuspend) {
				if (null === currentTreeHiddenStackCursor.current) {
					nextProps = workInProgressRoot;
					if (null !== nextProps && (dehydrated = getBumpedLaneForHydration(nextProps, renderLanes), 0 !== dehydrated && dehydrated !== prevState.retryLane)) throw prevState.retryLane = dehydrated, enqueueConcurrentRenderForLane(current, dehydrated), scheduleUpdateOnFiber(nextProps, current, dehydrated), SelectiveHydrationException;
					renderDidSuspendDelayIfPossible();
				}
				workInProgress = retryActivityComponentWithoutHydrating(current, workInProgress, renderLanes);
			} else current = prevState.treeContext, nextHydratableInstance = getNextHydratable(dehydrated.nextSibling), hydrationParentFiber = workInProgress, isHydrating = !0, hydrationErrors = null, rootOrSingletonContext = !1, null !== current && restoreSuspendedTreeContext(workInProgress, current), workInProgress = mountActivityChildren(workInProgress, nextProps), workInProgress.flags |= 0x8001000;
			return workInProgress;
		}
		current = createWorkInProgress(current.child, {
			mode: nextProps.mode,
			children: nextProps.children
		});
		current.ref = workInProgress.ref;
		workInProgress.child = current;
		current.return = workInProgress;
		return current;
	}
	function markRef(current, workInProgress) {
		var ref = workInProgress.ref;
		if (null === ref) null !== current && null !== current.ref && (workInProgress.flags |= 4194816);
		else {
			if ("function" !== typeof ref && "object" !== typeof ref) throw Error(formatProdErrorMessage(284));
			if (null === current || current.ref !== ref) workInProgress.flags |= 4194816;
		}
	}
	function updateFunctionComponent(current, workInProgress, Component, nextProps, renderLanes) {
		prepareToReadContext(workInProgress);
		Component = renderWithHooks(current, workInProgress, Component, nextProps, void 0, renderLanes);
		nextProps = checkDidRenderIdHook();
		if (null !== current && !didReceiveUpdate) return bailoutHooks(current, workInProgress, renderLanes), bailoutOnAlreadyFinishedWork(current, workInProgress, renderLanes);
		isHydrating && nextProps && pushMaterializedTreeId(workInProgress);
		workInProgress.flags |= 1;
		reconcileChildren(current, workInProgress, Component, renderLanes);
		return workInProgress.child;
	}
	function replayFunctionComponent(current, workInProgress, nextProps, Component, secondArg, renderLanes) {
		prepareToReadContext(workInProgress);
		workInProgress.updateQueue = null;
		nextProps = renderWithHooksAgain(workInProgress, Component, nextProps, secondArg);
		finishRenderingHooks(current);
		Component = checkDidRenderIdHook();
		if (null !== current && !didReceiveUpdate) return bailoutHooks(current, workInProgress, renderLanes), bailoutOnAlreadyFinishedWork(current, workInProgress, renderLanes);
		isHydrating && Component && pushMaterializedTreeId(workInProgress);
		workInProgress.flags |= 1;
		reconcileChildren(current, workInProgress, nextProps, renderLanes);
		return workInProgress.child;
	}
	function updateClassComponent(current, workInProgress, Component, nextProps, renderLanes) {
		prepareToReadContext(workInProgress);
		if (null === workInProgress.stateNode) {
			var context = emptyContextObject, contextType = Component.contextType;
			"object" === typeof contextType && null !== contextType && (context = readContext(contextType));
			context = new Component(nextProps, context);
			workInProgress.memoizedState = null !== context.state && void 0 !== context.state ? context.state : null;
			context.updater = classComponentUpdater;
			workInProgress.stateNode = context;
			context._reactInternals = workInProgress;
			context = workInProgress.stateNode;
			context.props = nextProps;
			context.state = workInProgress.memoizedState;
			context.refs = {};
			initializeUpdateQueue(workInProgress);
			contextType = Component.contextType;
			context.context = "object" === typeof contextType && null !== contextType ? readContext(contextType) : emptyContextObject;
			context.state = workInProgress.memoizedState;
			contextType = Component.getDerivedStateFromProps;
			"function" === typeof contextType && (applyDerivedStateFromProps(workInProgress, Component, contextType, nextProps), context.state = workInProgress.memoizedState);
			"function" === typeof Component.getDerivedStateFromProps || "function" === typeof context.getSnapshotBeforeUpdate || "function" !== typeof context.UNSAFE_componentWillMount && "function" !== typeof context.componentWillMount || (contextType = context.state, "function" === typeof context.componentWillMount && context.componentWillMount(), "function" === typeof context.UNSAFE_componentWillMount && context.UNSAFE_componentWillMount(), contextType !== context.state && classComponentUpdater.enqueueReplaceState(context, context.state, null), processUpdateQueue(workInProgress, nextProps, context, renderLanes), suspendIfUpdateReadFromEntangledAsyncAction(), context.state = workInProgress.memoizedState);
			"function" === typeof context.componentDidMount && (workInProgress.flags |= 4194308);
			nextProps = !0;
		} else if (null === current) {
			context = workInProgress.stateNode;
			var unresolvedOldProps = workInProgress.memoizedProps, oldProps = resolveClassComponentProps(Component, unresolvedOldProps);
			context.props = oldProps;
			var oldContext = context.context, contextType$jscomp$0 = Component.contextType;
			contextType = emptyContextObject;
			"object" === typeof contextType$jscomp$0 && null !== contextType$jscomp$0 && (contextType = readContext(contextType$jscomp$0));
			var getDerivedStateFromProps = Component.getDerivedStateFromProps;
			contextType$jscomp$0 = "function" === typeof getDerivedStateFromProps || "function" === typeof context.getSnapshotBeforeUpdate;
			unresolvedOldProps = workInProgress.pendingProps !== unresolvedOldProps;
			contextType$jscomp$0 || "function" !== typeof context.UNSAFE_componentWillReceiveProps && "function" !== typeof context.componentWillReceiveProps || (unresolvedOldProps || oldContext !== contextType) && callComponentWillReceiveProps(workInProgress, context, nextProps, contextType);
			hasForceUpdate = !1;
			var oldState = workInProgress.memoizedState;
			context.state = oldState;
			processUpdateQueue(workInProgress, nextProps, context, renderLanes);
			suspendIfUpdateReadFromEntangledAsyncAction();
			oldContext = workInProgress.memoizedState;
			unresolvedOldProps || oldState !== oldContext || hasForceUpdate ? ("function" === typeof getDerivedStateFromProps && (applyDerivedStateFromProps(workInProgress, Component, getDerivedStateFromProps, nextProps), oldContext = workInProgress.memoizedState), (oldProps = hasForceUpdate || checkShouldComponentUpdate(workInProgress, Component, oldProps, nextProps, oldState, oldContext, contextType)) ? (contextType$jscomp$0 || "function" !== typeof context.UNSAFE_componentWillMount && "function" !== typeof context.componentWillMount || ("function" === typeof context.componentWillMount && context.componentWillMount(), "function" === typeof context.UNSAFE_componentWillMount && context.UNSAFE_componentWillMount()), "function" === typeof context.componentDidMount && (workInProgress.flags |= 4194308)) : ("function" === typeof context.componentDidMount && (workInProgress.flags |= 4194308), workInProgress.memoizedProps = nextProps, workInProgress.memoizedState = oldContext), context.props = nextProps, context.state = oldContext, context.context = contextType, nextProps = oldProps) : ("function" === typeof context.componentDidMount && (workInProgress.flags |= 4194308), nextProps = !1);
		} else {
			context = workInProgress.stateNode;
			cloneUpdateQueue(current, workInProgress);
			contextType = workInProgress.memoizedProps;
			contextType$jscomp$0 = resolveClassComponentProps(Component, contextType);
			context.props = contextType$jscomp$0;
			getDerivedStateFromProps = workInProgress.pendingProps;
			oldState = context.context;
			oldContext = Component.contextType;
			oldProps = emptyContextObject;
			"object" === typeof oldContext && null !== oldContext && (oldProps = readContext(oldContext));
			unresolvedOldProps = Component.getDerivedStateFromProps;
			(oldContext = "function" === typeof unresolvedOldProps || "function" === typeof context.getSnapshotBeforeUpdate) || "function" !== typeof context.UNSAFE_componentWillReceiveProps && "function" !== typeof context.componentWillReceiveProps || (contextType !== getDerivedStateFromProps || oldState !== oldProps) && callComponentWillReceiveProps(workInProgress, context, nextProps, oldProps);
			hasForceUpdate = !1;
			oldState = workInProgress.memoizedState;
			context.state = oldState;
			processUpdateQueue(workInProgress, nextProps, context, renderLanes);
			suspendIfUpdateReadFromEntangledAsyncAction();
			var newState = workInProgress.memoizedState;
			contextType !== getDerivedStateFromProps || oldState !== newState || hasForceUpdate || null !== current && null !== current.dependencies && checkIfContextChanged(current.dependencies) ? ("function" === typeof unresolvedOldProps && (applyDerivedStateFromProps(workInProgress, Component, unresolvedOldProps, nextProps), newState = workInProgress.memoizedState), (contextType$jscomp$0 = hasForceUpdate || checkShouldComponentUpdate(workInProgress, Component, contextType$jscomp$0, nextProps, oldState, newState, oldProps) || null !== current && null !== current.dependencies && checkIfContextChanged(current.dependencies)) ? (oldContext || "function" !== typeof context.UNSAFE_componentWillUpdate && "function" !== typeof context.componentWillUpdate || ("function" === typeof context.componentWillUpdate && context.componentWillUpdate(nextProps, newState, oldProps), "function" === typeof context.UNSAFE_componentWillUpdate && context.UNSAFE_componentWillUpdate(nextProps, newState, oldProps)), "function" === typeof context.componentDidUpdate && (workInProgress.flags |= 4), "function" === typeof context.getSnapshotBeforeUpdate && (workInProgress.flags |= 1024)) : ("function" !== typeof context.componentDidUpdate || contextType === current.memoizedProps && oldState === current.memoizedState || (workInProgress.flags |= 4), "function" !== typeof context.getSnapshotBeforeUpdate || contextType === current.memoizedProps && oldState === current.memoizedState || (workInProgress.flags |= 1024), workInProgress.memoizedProps = nextProps, workInProgress.memoizedState = newState), context.props = nextProps, context.state = newState, context.context = oldProps, nextProps = contextType$jscomp$0) : ("function" !== typeof context.componentDidUpdate || contextType === current.memoizedProps && oldState === current.memoizedState || (workInProgress.flags |= 4), "function" !== typeof context.getSnapshotBeforeUpdate || contextType === current.memoizedProps && oldState === current.memoizedState || (workInProgress.flags |= 1024), nextProps = !1);
		}
		context = nextProps;
		markRef(current, workInProgress);
		nextProps = 0 !== (workInProgress.flags & 128);
		context || nextProps ? (context = workInProgress.stateNode, Component = nextProps && "function" !== typeof Component.getDerivedStateFromError ? null : context.render(), workInProgress.flags |= 1, null !== current && nextProps ? (workInProgress.child = reconcileChildFibers(workInProgress, current.child, null, renderLanes), workInProgress.child = reconcileChildFibers(workInProgress, null, Component, renderLanes)) : reconcileChildren(current, workInProgress, Component, renderLanes), workInProgress.memoizedState = context.state, current = workInProgress.child) : current = bailoutOnAlreadyFinishedWork(current, workInProgress, renderLanes);
		return current;
	}
	function mountHostRootWithoutHydrating(current, workInProgress, nextChildren, renderLanes) {
		resetHydrationState();
		workInProgress.flags |= 256;
		reconcileChildren(current, workInProgress, nextChildren, renderLanes);
		return workInProgress.child;
	}
	var SUSPENDED_MARKER = {
		dehydrated: null,
		treeContext: null,
		retryLane: 0,
		hydrationErrors: null
	};
	function mountSuspenseOffscreenState(renderLanes) {
		return {
			baseLanes: renderLanes,
			cachePool: getSuspendedCache()
		};
	}
	function getRemainingWorkInPrimaryTree(current, primaryTreeDidDefer, renderLanes) {
		current = null !== current ? current.childLanes & ~renderLanes : 0;
		primaryTreeDidDefer && (current |= workInProgressDeferredLane);
		return current;
	}
	function updateSuspenseComponent(current, workInProgress, renderLanes) {
		var nextProps = workInProgress.pendingProps, showFallback = !1, didSuspend = 0 !== (workInProgress.flags & 128), JSCompiler_temp;
		(JSCompiler_temp = didSuspend) || (JSCompiler_temp = null !== current && null === current.memoizedState ? !1 : 0 !== (suspenseStackCursor.current & 2));
		JSCompiler_temp && (showFallback = !0, workInProgress.flags &= -129);
		JSCompiler_temp = 0 !== (workInProgress.flags & 32);
		workInProgress.flags &= -33;
		if (null === current) {
			if (isHydrating) {
				showFallback ? pushPrimaryTreeSuspenseHandler(workInProgress) : reuseSuspenseHandlerOnStack();
				(current = nextHydratableInstance) ? (current = canHydrateHydrationBoundary(current, rootOrSingletonContext), current = null !== current && "&" !== current.data ? current : null, null !== current && (workInProgress.memoizedState = {
					dehydrated: current,
					treeContext: null !== treeContextProvider ? {
						id: treeContextId,
						overflow: treeContextOverflow
					} : null,
					retryLane: 536870912,
					hydrationErrors: null
				}, renderLanes = createFiberFromDehydratedFragment(current), renderLanes.return = workInProgress, workInProgress.child = renderLanes, hydrationParentFiber = workInProgress, nextHydratableInstance = null)) : current = null;
				if (null === current) throw throwOnHydrationMismatch(workInProgress);
				isSuspenseInstanceFallback(current) ? workInProgress.lanes = 32 : workInProgress.lanes = 536870912;
				return null;
			}
			didSuspend = nextProps.children;
			nextProps = nextProps.fallback;
			if (showFallback) return reuseSuspenseHandlerOnStack(), showFallback = workInProgress.mode, didSuspend = mountWorkInProgressOffscreenFiber({
				mode: "hidden",
				children: didSuspend
			}, showFallback), nextProps = createFiberFromFragment(nextProps, showFallback, renderLanes, null), didSuspend.return = workInProgress, nextProps.return = workInProgress, didSuspend.sibling = nextProps, workInProgress.child = didSuspend, nextProps = workInProgress.child, nextProps.memoizedState = mountSuspenseOffscreenState(renderLanes), nextProps.childLanes = getRemainingWorkInPrimaryTree(current, JSCompiler_temp, renderLanes), workInProgress.memoizedState = SUSPENDED_MARKER, bailoutOffscreenComponent(null, nextProps);
			pushPrimaryTreeSuspenseHandler(workInProgress);
			return mountSuspensePrimaryChildren(workInProgress, didSuspend);
		}
		var prevState = current.memoizedState;
		if (null !== prevState) {
			var dehydrated$96 = prevState.dehydrated;
			if (null !== dehydrated$96) return updateDehydratedSuspenseComponent(current, workInProgress, didSuspend, JSCompiler_temp, nextProps, dehydrated$96, prevState, renderLanes);
		}
		if (showFallback) return reuseSuspenseHandlerOnStack(), showFallback = nextProps.fallback, didSuspend = workInProgress.mode, prevState = current.child, dehydrated$96 = prevState.sibling, nextProps = createWorkInProgress(prevState, {
			mode: "hidden",
			children: nextProps.children
		}), nextProps.subtreeFlags = prevState.subtreeFlags & 0x47f00000, null !== dehydrated$96 ? showFallback = createWorkInProgress(dehydrated$96, showFallback) : (showFallback = createFiberFromFragment(showFallback, didSuspend, renderLanes, null), showFallback.flags |= 2), showFallback.return = workInProgress, nextProps.return = workInProgress, nextProps.sibling = showFallback, workInProgress.child = nextProps, bailoutOffscreenComponent(null, nextProps), nextProps = workInProgress.child, showFallback = current.child.memoizedState, null === showFallback ? showFallback = mountSuspenseOffscreenState(renderLanes) : (didSuspend = showFallback.cachePool, null !== didSuspend ? (prevState = CacheContext._currentValue, didSuspend = didSuspend.parent !== prevState ? {
			parent: prevState,
			pool: prevState
		} : didSuspend) : didSuspend = getSuspendedCache(), showFallback = {
			baseLanes: showFallback.baseLanes | renderLanes,
			cachePool: didSuspend
		}), nextProps.memoizedState = showFallback, nextProps.childLanes = getRemainingWorkInPrimaryTree(current, JSCompiler_temp, renderLanes), workInProgress.memoizedState = SUSPENDED_MARKER, bailoutOffscreenComponent(current.child, nextProps);
		pushPrimaryTreeSuspenseHandler(workInProgress);
		renderLanes = current.child;
		current = renderLanes.sibling;
		renderLanes = createWorkInProgress(renderLanes, {
			mode: "visible",
			children: nextProps.children
		});
		renderLanes.return = workInProgress;
		renderLanes.sibling = null;
		null !== current && (JSCompiler_temp = workInProgress.deletions, null === JSCompiler_temp ? (workInProgress.deletions = [current], workInProgress.flags |= 16) : JSCompiler_temp.push(current));
		workInProgress.child = renderLanes;
		workInProgress.memoizedState = null;
		return renderLanes;
	}
	function mountSuspensePrimaryChildren(workInProgress, primaryChildren) {
		primaryChildren = mountWorkInProgressOffscreenFiber({
			mode: "visible",
			children: primaryChildren
		}, workInProgress.mode);
		primaryChildren.return = workInProgress;
		return workInProgress.child = primaryChildren;
	}
	function mountWorkInProgressOffscreenFiber(offscreenProps, mode) {
		offscreenProps = createFiberImplClass(22, offscreenProps, null, mode);
		offscreenProps.lanes = 0;
		return offscreenProps;
	}
	function retrySuspenseComponentWithoutHydrating(current, workInProgress, renderLanes) {
		reconcileChildFibers(workInProgress, current.child, null, renderLanes);
		current = mountSuspensePrimaryChildren(workInProgress, workInProgress.pendingProps.children);
		current.flags |= 2;
		workInProgress.memoizedState = null;
		return current;
	}
	function updateDehydratedSuspenseComponent(current, workInProgress, didSuspend, didPrimaryChildrenDefer, nextProps, suspenseInstance, suspenseState, renderLanes) {
		if (didSuspend) {
			if (workInProgress.flags & 256) return pushPrimaryTreeSuspenseHandler(workInProgress), workInProgress.flags &= -257, retrySuspenseComponentWithoutHydrating(current, workInProgress, renderLanes);
			if (null !== workInProgress.memoizedState) return reuseSuspenseHandlerOnStack(), workInProgress.child = current.child, workInProgress.flags |= 128, null;
			reuseSuspenseHandlerOnStack();
			suspenseInstance = nextProps.fallback;
			suspenseState = workInProgress.mode;
			nextProps = mountWorkInProgressOffscreenFiber({
				mode: "visible",
				children: nextProps.children
			}, suspenseState);
			suspenseInstance = createFiberFromFragment(suspenseInstance, suspenseState, renderLanes, null);
			suspenseInstance.flags |= 2;
			nextProps.return = workInProgress;
			suspenseInstance.return = workInProgress;
			nextProps.sibling = suspenseInstance;
			workInProgress.child = nextProps;
			reconcileChildFibers(workInProgress, current.child, null, renderLanes);
			nextProps = workInProgress.child;
			nextProps.memoizedState = mountSuspenseOffscreenState(renderLanes);
			nextProps.childLanes = getRemainingWorkInPrimaryTree(current, didPrimaryChildrenDefer, renderLanes);
			workInProgress.memoizedState = SUSPENDED_MARKER;
			return bailoutOffscreenComponent(null, nextProps);
		}
		pushPrimaryTreeSuspenseHandler(workInProgress);
		if (isSuspenseInstanceFallback(suspenseInstance)) {
			didPrimaryChildrenDefer = suspenseInstance.nextSibling && suspenseInstance.nextSibling.dataset;
			if (didPrimaryChildrenDefer) var digest = didPrimaryChildrenDefer.dgst;
			didPrimaryChildrenDefer = digest;
			"" !== didPrimaryChildrenDefer && (nextProps = Error(formatProdErrorMessage(419)), nextProps.stack = "", nextProps.digest = didPrimaryChildrenDefer, queueHydrationError({
				value: nextProps,
				source: null,
				stack: null
			}));
			return retrySuspenseComponentWithoutHydrating(current, workInProgress, renderLanes);
		}
		didReceiveUpdate || propagateParentContextChanges(current, workInProgress, renderLanes, !1);
		didPrimaryChildrenDefer = 0 !== (renderLanes & current.childLanes);
		if (didReceiveUpdate || didPrimaryChildrenDefer) {
			if (null !== currentTreeHiddenStackCursor.current) return retrySuspenseComponentWithoutHydrating(current, workInProgress, renderLanes);
			didPrimaryChildrenDefer = workInProgressRoot;
			if (null !== didPrimaryChildrenDefer && (nextProps = getBumpedLaneForHydration(didPrimaryChildrenDefer, renderLanes), 0 !== nextProps && nextProps !== suspenseState.retryLane)) throw suspenseState.retryLane = nextProps, enqueueConcurrentRenderForLane(current, nextProps), scheduleUpdateOnFiber(didPrimaryChildrenDefer, current, nextProps), SelectiveHydrationException;
			isSuspenseInstancePending(suspenseInstance) || renderDidSuspendDelayIfPossible();
			return retrySuspenseComponentWithoutHydrating(current, workInProgress, renderLanes);
		}
		if (isSuspenseInstancePending(suspenseInstance)) return workInProgress.flags |= 192, workInProgress.child = current.child, null;
		current = suspenseState.treeContext;
		nextHydratableInstance = getNextHydratable(suspenseInstance.nextSibling);
		hydrationParentFiber = workInProgress;
		isHydrating = !0;
		hydrationErrors = null;
		rootOrSingletonContext = !1;
		null !== current && restoreSuspendedTreeContext(workInProgress, current);
		workInProgress = mountSuspensePrimaryChildren(workInProgress, nextProps.children);
		workInProgress.flags |= 0x8001000;
		return workInProgress;
	}
	function scheduleSuspenseWorkOnFiber(fiber, renderLanes, propagationRoot) {
		fiber.lanes |= renderLanes;
		var alternate = fiber.alternate;
		null !== alternate && (alternate.lanes |= renderLanes);
		scheduleContextWorkOnParentPath(fiber.return, renderLanes, propagationRoot);
	}
	function findLastContentRow(firstChild) {
		for (var lastContentRow = null; null !== firstChild;) {
			var currentRow = firstChild.alternate;
			null !== currentRow && null === findFirstSuspended(currentRow) && (lastContentRow = firstChild);
			firstChild = firstChild.sibling;
		}
		return lastContentRow;
	}
	function initSuspenseListRenderState(workInProgress, isBackwards, tail, lastContentRow, tailMode, treeForkCount) {
		var renderState = workInProgress.memoizedState;
		null === renderState ? workInProgress.memoizedState = {
			isBackwards,
			rendering: null,
			renderingStartTime: 0,
			last: lastContentRow,
			tail,
			tailMode,
			treeForkCount
		} : (renderState.isBackwards = isBackwards, renderState.rendering = null, renderState.renderingStartTime = 0, renderState.last = lastContentRow, renderState.tail = tail, renderState.tailMode = tailMode, renderState.treeForkCount = treeForkCount);
	}
	function reverseChildren(fiber) {
		var row = fiber.child;
		for (fiber.child = null; null !== row;) {
			var nextRow = row.sibling;
			row.sibling = fiber.child;
			fiber.child = row;
			row = nextRow;
		}
	}
	function updateSuspenseListComponent(current, workInProgress, renderLanes) {
		var nextProps = workInProgress.pendingProps, revealOrder = nextProps.revealOrder, tailMode = nextProps.tail;
		nextProps = nextProps.children;
		var suspenseContext = suspenseStackCursor.current;
		if (workInProgress.flags & 128) return pushSuspenseListContext(workInProgress, suspenseContext), null;
		var shouldForceFallback = 0 !== (suspenseContext & 2);
		shouldForceFallback ? (suspenseContext = suspenseContext & 1 | 2, workInProgress.flags |= 128) : suspenseContext &= 1;
		pushSuspenseListContext(workInProgress, suspenseContext);
		"backwards" === revealOrder && null !== current ? (reverseChildren(current), reconcileChildren(current, workInProgress, nextProps, renderLanes), reverseChildren(current)) : reconcileChildren(current, workInProgress, nextProps, renderLanes);
		nextProps = isHydrating ? treeForkCount : 0;
		if (!shouldForceFallback && null !== current && 0 !== (current.flags & 128)) a: for (current = workInProgress.child; null !== current;) {
			if (13 === current.tag) null !== current.memoizedState && scheduleSuspenseWorkOnFiber(current, renderLanes, workInProgress);
			else if (19 === current.tag) scheduleSuspenseWorkOnFiber(current, renderLanes, workInProgress);
			else if (null !== current.child) {
				current.child.return = current;
				current = current.child;
				continue;
			}
			if (current === workInProgress) break a;
			for (; null === current.sibling;) {
				if (null === current.return || current.return === workInProgress) break a;
				current = current.return;
			}
			current.sibling.return = current.return;
			current = current.sibling;
		}
		switch (revealOrder) {
			case "backwards":
				renderLanes = findLastContentRow(workInProgress.child);
				null === renderLanes ? (revealOrder = workInProgress.child, workInProgress.child = null) : (revealOrder = renderLanes.sibling, renderLanes.sibling = null, reverseChildren(workInProgress));
				initSuspenseListRenderState(workInProgress, !0, revealOrder, null, tailMode, nextProps);
				break;
			case "unstable_legacy-backwards":
				renderLanes = null;
				revealOrder = workInProgress.child;
				for (workInProgress.child = null; null !== revealOrder;) {
					current = revealOrder.alternate;
					if (null !== current && null === findFirstSuspended(current)) {
						workInProgress.child = revealOrder;
						break;
					}
					current = revealOrder.sibling;
					revealOrder.sibling = renderLanes;
					renderLanes = revealOrder;
					revealOrder = current;
				}
				initSuspenseListRenderState(workInProgress, !0, renderLanes, null, tailMode, nextProps);
				break;
			case "together":
				initSuspenseListRenderState(workInProgress, !1, null, null, void 0, nextProps);
				break;
			case "independent":
				workInProgress.memoizedState = null;
				break;
			default: renderLanes = findLastContentRow(workInProgress.child), null === renderLanes ? (revealOrder = workInProgress.child, workInProgress.child = null) : (revealOrder = renderLanes.sibling, renderLanes.sibling = null), initSuspenseListRenderState(workInProgress, !1, revealOrder, renderLanes, tailMode, nextProps);
		}
		return workInProgress.child;
	}
	function updateContextProvider(current, workInProgress, renderLanes) {
		var newProps = workInProgress.pendingProps;
		pushProvider(workInProgress, workInProgress.type, newProps.value);
		reconcileChildren(current, workInProgress, newProps.children, renderLanes);
		return workInProgress.child;
	}
	function bailoutOnAlreadyFinishedWork(current, workInProgress, renderLanes) {
		null !== current && (workInProgress.dependencies = current.dependencies);
		workInProgressRootSkippedLanes |= workInProgress.lanes;
		if (0 === (renderLanes & workInProgress.childLanes)) if (null !== current) {
			if (propagateParentContextChanges(current, workInProgress, renderLanes, !1), 0 === (renderLanes & workInProgress.childLanes)) return null;
		} else return null;
		if (null !== current && workInProgress.child !== current.child) throw Error(formatProdErrorMessage(153));
		if (null !== workInProgress.child) {
			current = workInProgress.child;
			renderLanes = createWorkInProgress(current, current.pendingProps);
			workInProgress.child = renderLanes;
			for (renderLanes.return = workInProgress; null !== current.sibling;) current = current.sibling, renderLanes = renderLanes.sibling = createWorkInProgress(current, current.pendingProps), renderLanes.return = workInProgress;
			renderLanes.sibling = null;
		}
		return workInProgress.child;
	}
	function checkScheduledUpdateOrContext(current, renderLanes) {
		if (0 !== (current.lanes & renderLanes)) return !0;
		current = current.dependencies;
		return null !== current && checkIfContextChanged(current) ? !0 : !1;
	}
	function attemptEarlyBailoutIfNoScheduledUpdate(current, workInProgress, renderLanes) {
		switch (workInProgress.tag) {
			case 3:
				pushHostContainer(workInProgress, workInProgress.stateNode.containerInfo);
				pushProvider(workInProgress, CacheContext, current.memoizedState.cache);
				resetHydrationState();
				break;
			case 27:
			case 5:
				pushHostContext(workInProgress);
				break;
			case 4:
				pushHostContainer(workInProgress, workInProgress.stateNode.containerInfo);
				break;
			case 10:
				pushProvider(workInProgress, workInProgress.type, workInProgress.memoizedProps.value);
				break;
			case 31:
				if (null !== workInProgress.memoizedState) return workInProgress.flags |= 128, pushDehydratedActivitySuspenseHandler(workInProgress), null;
				break;
			case 13:
				var state$108 = workInProgress.memoizedState;
				if (null !== state$108) {
					if (null !== state$108.dehydrated) return pushPrimaryTreeSuspenseHandler(workInProgress), workInProgress.flags |= 128, null;
					state$108 = propagateParentContextChanges(current, workInProgress, renderLanes, !1);
					var primaryChildLanes = workInProgress.child.childLanes;
					if (state$108 || 0 !== (renderLanes & primaryChildLanes)) return updateSuspenseComponent(current, workInProgress, renderLanes);
					pushPrimaryTreeSuspenseHandler(workInProgress);
					current = bailoutOnAlreadyFinishedWork(current, workInProgress, renderLanes);
					return null !== current ? current.sibling : null;
				}
				pushPrimaryTreeSuspenseHandler(workInProgress);
				break;
			case 19:
				if (workInProgress.flags & 128) return updateSuspenseListComponent(current, workInProgress, renderLanes);
				primaryChildLanes = 0 !== (current.flags & 128);
				state$108 = 0 !== (renderLanes & workInProgress.childLanes);
				state$108 || (propagateParentContextChanges(current, workInProgress, renderLanes, !1), state$108 = 0 !== (renderLanes & workInProgress.childLanes));
				if (primaryChildLanes) {
					if (state$108) return updateSuspenseListComponent(current, workInProgress, renderLanes);
					workInProgress.flags |= 128;
				}
				primaryChildLanes = workInProgress.memoizedState;
				null !== primaryChildLanes && (primaryChildLanes.rendering = null, primaryChildLanes.tail = null, primaryChildLanes.lastEffect = null);
				pushSuspenseListContext(workInProgress, suspenseStackCursor.current);
				if (state$108) break;
				else return null;
			case 22: return workInProgress.lanes = 0, updateOffscreenComponent(current, workInProgress, renderLanes, workInProgress.pendingProps);
			case 24: pushProvider(workInProgress, CacheContext, current.memoizedState.cache);
		}
		return bailoutOnAlreadyFinishedWork(current, workInProgress, renderLanes);
	}
	function beginWork(current, workInProgress, renderLanes) {
		if (null !== current) if (current.memoizedProps !== workInProgress.pendingProps) didReceiveUpdate = !0;
		else {
			if (!checkScheduledUpdateOrContext(current, renderLanes) && 0 === (workInProgress.flags & 128)) return didReceiveUpdate = !1, attemptEarlyBailoutIfNoScheduledUpdate(current, workInProgress, renderLanes);
			didReceiveUpdate = 0 !== (current.flags & 131072) ? !0 : !1;
		}
		else didReceiveUpdate = !1, isHydrating && 0 !== (workInProgress.flags & 1048576) && pushTreeId(workInProgress, treeForkCount, workInProgress.index);
		workInProgress.lanes = 0;
		switch (workInProgress.tag) {
			case 16:
				a: {
					var props = workInProgress.pendingProps;
					current = resolveLazy(workInProgress.elementType);
					workInProgress.type = current;
					if ("function" === typeof current) shouldConstruct(current) ? (props = resolveClassComponentProps(current, props), workInProgress.tag = 1, workInProgress = updateClassComponent(null, workInProgress, current, props, renderLanes)) : (workInProgress.tag = 0, workInProgress = updateFunctionComponent(null, workInProgress, current, props, renderLanes));
					else {
						if (void 0 !== current && null !== current) {
							var $$typeof = current.$$typeof;
							if ($$typeof === REACT_FORWARD_REF_TYPE) {
								workInProgress.tag = 11;
								workInProgress = updateForwardRef(null, workInProgress, current, props, renderLanes);
								break a;
							} else if ($$typeof === REACT_MEMO_TYPE) {
								workInProgress.tag = 14;
								workInProgress = updateMemoComponent(null, workInProgress, current, props, renderLanes);
								break a;
							} else if ($$typeof === REACT_CONTEXT_TYPE) {
								workInProgress.tag = 10;
								workInProgress.type = current;
								workInProgress = updateContextProvider(null, workInProgress, renderLanes);
								break a;
							}
						}
						workInProgress = getComponentNameFromType(current) || current;
						throw Error(formatProdErrorMessage(306, workInProgress, ""));
					}
				}
				return workInProgress;
			case 0: return updateFunctionComponent(current, workInProgress, workInProgress.type, workInProgress.pendingProps, renderLanes);
			case 1: return props = workInProgress.type, $$typeof = resolveClassComponentProps(props, workInProgress.pendingProps), updateClassComponent(current, workInProgress, props, $$typeof, renderLanes);
			case 3:
				a: {
					pushHostContainer(workInProgress, workInProgress.stateNode.containerInfo);
					if (null === current) throw Error(formatProdErrorMessage(387));
					props = workInProgress.pendingProps;
					var prevState = workInProgress.memoizedState;
					$$typeof = prevState.element;
					cloneUpdateQueue(current, workInProgress);
					processUpdateQueue(workInProgress, props, null, renderLanes);
					var nextState = workInProgress.memoizedState;
					props = nextState.cache;
					pushProvider(workInProgress, CacheContext, props);
					props !== prevState.cache && propagateContextChanges(workInProgress, [CacheContext], renderLanes, !0);
					suspendIfUpdateReadFromEntangledAsyncAction();
					props = nextState.element;
					if (prevState.isDehydrated) if (prevState = {
						element: props,
						isDehydrated: !1,
						cache: nextState.cache
					}, workInProgress.updateQueue.baseState = prevState, workInProgress.memoizedState = prevState, workInProgress.flags & 256) {
						workInProgress = mountHostRootWithoutHydrating(current, workInProgress, props, renderLanes);
						break a;
					} else if (props !== $$typeof) {
						$$typeof = createCapturedValueAtFiber(Error(formatProdErrorMessage(424)), workInProgress);
						queueHydrationError($$typeof);
						workInProgress = mountHostRootWithoutHydrating(current, workInProgress, props, renderLanes);
						break a;
					} else {
						current = workInProgress.stateNode.containerInfo;
						switch (current.nodeType) {
							case 9:
								current = current.body;
								break;
							default: current = "HTML" === current.nodeName ? current.ownerDocument.body : current;
						}
						nextHydratableInstance = getNextHydratable(current.firstChild);
						hydrationParentFiber = workInProgress;
						isHydrating = !0;
						hydrationErrors = null;
						rootOrSingletonContext = !0;
						renderLanes = mountChildFibers(workInProgress, null, props, renderLanes);
						for (workInProgress.child = renderLanes; renderLanes;) renderLanes.flags = renderLanes.flags & -3 | 0x8001000, renderLanes = renderLanes.sibling;
					}
					else {
						resetHydrationState();
						if (props === $$typeof) {
							workInProgress = bailoutOnAlreadyFinishedWork(current, workInProgress, renderLanes);
							break a;
						}
						reconcileChildren(current, workInProgress, props, renderLanes);
					}
					workInProgress = workInProgress.child;
				}
				return workInProgress;
			case 26: return markRef(current, workInProgress), null === current ? (renderLanes = getResource(workInProgress.type, null, workInProgress.pendingProps, null)) ? workInProgress.memoizedState = renderLanes : isHydrating || (workInProgress.stateNode = createHoistableInstance(workInProgress.type, workInProgress.pendingProps, rootInstanceStackCursor.current, workInProgress)) : workInProgress.memoizedState = getResource(workInProgress.type, current.memoizedProps, workInProgress.pendingProps, current.memoizedState), null;
			case 27: return pushHostContext(workInProgress), null === current && isHydrating && (props = workInProgress.stateNode = resolveSingletonInstance(workInProgress.type, workInProgress.pendingProps, rootInstanceStackCursor.current), hydrationParentFiber = workInProgress, rootOrSingletonContext = !0, $$typeof = nextHydratableInstance, isSingletonScope(workInProgress.type) ? (previousHydratableOnEnteringScopedSingleton = $$typeof, nextHydratableInstance = getNextHydratable(props.firstChild)) : nextHydratableInstance = $$typeof), reconcileChildren(current, workInProgress, workInProgress.pendingProps.children, renderLanes), markRef(current, workInProgress), null === current && (workInProgress.flags |= 4194304), workInProgress.child;
			case 5:
				if (null === current && isHydrating) {
					if ($$typeof = props = nextHydratableInstance) props = canHydrateInstance(props, workInProgress.type, workInProgress.pendingProps, rootOrSingletonContext), null !== props ? (workInProgress.stateNode = props, hydrationParentFiber = workInProgress, nextHydratableInstance = getNextHydratable(props.firstChild), rootOrSingletonContext = !1, $$typeof = !0) : $$typeof = !1;
					$$typeof || throwOnHydrationMismatch(workInProgress);
				}
				pushHostContext(workInProgress);
				$$typeof = workInProgress.type;
				prevState = workInProgress.pendingProps;
				nextState = null !== current ? current.memoizedProps : null;
				props = prevState.children;
				shouldSetTextContent($$typeof, prevState) ? props = null : null !== nextState && shouldSetTextContent($$typeof, nextState) && (workInProgress.flags |= 32);
				null !== workInProgress.memoizedState && ($$typeof = renderWithHooks(current, workInProgress, TransitionAwareHostComponent, null, null, renderLanes), HostTransitionContext._currentValue = $$typeof);
				markRef(current, workInProgress);
				reconcileChildren(current, workInProgress, props, renderLanes);
				return workInProgress.child;
			case 6:
				if (null === current && isHydrating) {
					if (current = renderLanes = nextHydratableInstance) renderLanes = canHydrateTextInstance(renderLanes, workInProgress.pendingProps, rootOrSingletonContext), null !== renderLanes ? (workInProgress.stateNode = renderLanes, hydrationParentFiber = workInProgress, nextHydratableInstance = null, current = !0) : current = !1;
					current || throwOnHydrationMismatch(workInProgress);
				}
				return null;
			case 13: return updateSuspenseComponent(current, workInProgress, renderLanes);
			case 4: return pushHostContainer(workInProgress, workInProgress.stateNode.containerInfo), props = workInProgress.pendingProps, null === current ? workInProgress.child = reconcileChildFibers(workInProgress, null, props, renderLanes) : reconcileChildren(current, workInProgress, props, renderLanes), workInProgress.child;
			case 11: return updateForwardRef(current, workInProgress, workInProgress.type, workInProgress.pendingProps, renderLanes);
			case 7: return props = workInProgress.pendingProps, markRef(current, workInProgress), reconcileChildren(current, workInProgress, props, renderLanes), workInProgress.child;
			case 8: return reconcileChildren(current, workInProgress, workInProgress.pendingProps.children, renderLanes), workInProgress.child;
			case 12: return reconcileChildren(current, workInProgress, workInProgress.pendingProps.children, renderLanes), workInProgress.child;
			case 10: return updateContextProvider(current, workInProgress, renderLanes);
			case 9: return $$typeof = workInProgress.type._context, props = workInProgress.pendingProps.children, prepareToReadContext(workInProgress), $$typeof = readContext($$typeof), props = props($$typeof), workInProgress.flags |= 1, reconcileChildren(current, workInProgress, props, renderLanes), workInProgress.child;
			case 14: return updateMemoComponent(current, workInProgress, workInProgress.type, workInProgress.pendingProps, renderLanes);
			case 15: return updateSimpleMemoComponent(current, workInProgress, workInProgress.type, workInProgress.pendingProps, renderLanes);
			case 19: return updateSuspenseListComponent(current, workInProgress, renderLanes);
			case 31: return updateActivityComponent(current, workInProgress, renderLanes);
			case 22: return updateOffscreenComponent(current, workInProgress, renderLanes, workInProgress.pendingProps);
			case 24: return prepareToReadContext(workInProgress), props = readContext(CacheContext), null === current ? ($$typeof = peekCacheFromPool(), null === $$typeof && ($$typeof = workInProgressRoot, prevState = createCache(), $$typeof.pooledCache = prevState, prevState.refCount++, null !== prevState && ($$typeof.pooledCacheLanes |= renderLanes), $$typeof = prevState), workInProgress.memoizedState = {
				parent: props,
				cache: $$typeof
			}, initializeUpdateQueue(workInProgress), pushProvider(workInProgress, CacheContext, $$typeof)) : (0 !== (current.lanes & renderLanes) && (cloneUpdateQueue(current, workInProgress), processUpdateQueue(workInProgress, null, null, renderLanes), suspendIfUpdateReadFromEntangledAsyncAction()), $$typeof = current.memoizedState, prevState = workInProgress.memoizedState, $$typeof.parent !== props ? ($$typeof = {
				parent: props,
				cache: props
			}, workInProgress.memoizedState = $$typeof, 0 === workInProgress.lanes && (workInProgress.memoizedState = workInProgress.updateQueue.baseState = $$typeof), pushProvider(workInProgress, CacheContext, props)) : (props = prevState.cache, pushProvider(workInProgress, CacheContext, props), props !== $$typeof.cache && propagateContextChanges(workInProgress, [CacheContext], renderLanes, !0))), reconcileChildren(current, workInProgress, workInProgress.pendingProps.children, renderLanes), workInProgress.child;
			case 30: return null === workInProgress.stateNode && (workInProgress.stateNode = {
				autoName: null,
				paired: null,
				clones: null,
				ref: null
			}), props = workInProgress.pendingProps, null != props.name && "auto" !== props.name ? workInProgress.flags |= null === current ? 18882560 : 18874368 : isHydrating && pushMaterializedTreeId(workInProgress), null !== current && current.memoizedProps.name !== props.name ? workInProgress.flags |= 4194816 : markRef(current, workInProgress), reconcileChildren(current, workInProgress, props.children, renderLanes), workInProgress.child;
			case 29: throw workInProgress.pendingProps;
		}
		throw Error(formatProdErrorMessage(156, workInProgress.tag));
	}
	function markUpdate(workInProgress) {
		workInProgress.flags |= 4;
	}
	function preloadInstanceAndSuspendIfNeeded(workInProgress, type, oldProps, newProps, renderLanes) {
		var JSCompiler_temp;
		if (JSCompiler_temp = 0 !== (workInProgress.mode & 32)) JSCompiler_temp = null === oldProps ? maySuspendCommit(type, newProps) : maySuspendCommit(type, newProps) && (newProps.src !== oldProps.src || newProps.srcSet !== oldProps.srcSet);
		if (JSCompiler_temp) {
			if (workInProgress.flags |= 16777216, (renderLanes & 335544128) === renderLanes) if (workInProgress.stateNode.complete) workInProgress.flags |= 8192;
			else if (shouldRemainOnPreviousScreen()) workInProgress.flags |= 8192;
			else throw suspendedThenable = noopSuspenseyCommitThenable, SuspenseyCommitException;
		} else workInProgress.flags &= -16777217;
	}
	function preloadResourceAndSuspendIfNeeded(workInProgress, resource) {
		if ("stylesheet" !== resource.type || 0 !== (resource.state.loading & 4)) workInProgress.flags &= -16777217;
		else if (workInProgress.flags |= 16777216, !preloadResource(resource)) if (shouldRemainOnPreviousScreen()) workInProgress.flags |= 8192;
		else throw suspendedThenable = noopSuspenseyCommitThenable, SuspenseyCommitException;
	}
	function scheduleRetryEffect(workInProgress, retryQueue) {
		null !== retryQueue && (workInProgress.flags |= 4);
		workInProgress.flags & 16384 && (retryQueue = 22 !== workInProgress.tag ? claimNextRetryLane() : 536870912, workInProgress.lanes |= retryQueue, workInProgressSuspendedRetryLanes |= retryQueue);
	}
	function cutOffTailIfNeeded(renderState, hasRenderedATailFallback) {
		if (!isHydrating) switch (renderState.tailMode) {
			case "visible": break;
			case "collapsed":
				for (var tailNode = renderState.tail, lastTailNode = null; null !== tailNode;) null !== tailNode.alternate && (lastTailNode = tailNode), tailNode = tailNode.sibling;
				null === lastTailNode ? hasRenderedATailFallback || null === renderState.tail ? renderState.tail = null : renderState.tail.sibling = null : lastTailNode.sibling = null;
				break;
			default:
				hasRenderedATailFallback = renderState.tail;
				for (tailNode = null; null !== hasRenderedATailFallback;) null !== hasRenderedATailFallback.alternate && (tailNode = hasRenderedATailFallback), hasRenderedATailFallback = hasRenderedATailFallback.sibling;
				null === tailNode ? renderState.tail = null : tailNode.sibling = null;
		}
	}
	function bubbleProperties(completedWork) {
		var didBailout = null !== completedWork.alternate && completedWork.alternate.child === completedWork.child, newChildLanes = 0, subtreeFlags = 0;
		if (didBailout) for (var child$113 = completedWork.child; null !== child$113;) newChildLanes |= child$113.lanes | child$113.childLanes, subtreeFlags |= child$113.subtreeFlags & 0x47f00000, subtreeFlags |= child$113.flags & 0x47f00000, child$113.return = completedWork, child$113 = child$113.sibling;
		else for (child$113 = completedWork.child; null !== child$113;) newChildLanes |= child$113.lanes | child$113.childLanes, subtreeFlags |= child$113.subtreeFlags, subtreeFlags |= child$113.flags, child$113.return = completedWork, child$113 = child$113.sibling;
		completedWork.subtreeFlags |= subtreeFlags;
		completedWork.childLanes = newChildLanes;
		return didBailout;
	}
	function completeWork(current, workInProgress, renderLanes) {
		var newProps = workInProgress.pendingProps;
		popTreeContext(workInProgress);
		switch (workInProgress.tag) {
			case 16:
			case 15:
			case 0:
			case 11:
			case 7:
			case 8:
			case 12:
			case 9:
			case 14: return bubbleProperties(workInProgress), null;
			case 1: return bubbleProperties(workInProgress), null;
			case 3:
				renderLanes = workInProgress.stateNode;
				newProps = null;
				null !== current && (newProps = current.memoizedState.cache);
				workInProgress.memoizedState.cache !== newProps && (workInProgress.flags |= 2048);
				popProvider(CacheContext);
				popHostContainer();
				renderLanes.pendingContext && (renderLanes.context = renderLanes.pendingContext, renderLanes.pendingContext = null);
				if (null === current || null === current.child) popHydrationState(workInProgress) ? markUpdate(workInProgress) : null === current || current.memoizedState.isDehydrated && 0 === (workInProgress.flags & 256) || (workInProgress.flags |= 1024, upgradeHydrationErrorsToRecoverable());
				bubbleProperties(workInProgress);
				return null;
			case 26:
				var type = workInProgress.type, nextResource = workInProgress.memoizedState;
				null === current ? (markUpdate(workInProgress), null !== nextResource ? (bubbleProperties(workInProgress), preloadResourceAndSuspendIfNeeded(workInProgress, nextResource)) : (bubbleProperties(workInProgress), preloadInstanceAndSuspendIfNeeded(workInProgress, type, null, newProps, renderLanes))) : nextResource ? nextResource !== current.memoizedState ? (markUpdate(workInProgress), bubbleProperties(workInProgress), preloadResourceAndSuspendIfNeeded(workInProgress, nextResource)) : (bubbleProperties(workInProgress), workInProgress.flags &= -16777217) : (current = current.memoizedProps, current !== newProps && markUpdate(workInProgress), bubbleProperties(workInProgress), preloadInstanceAndSuspendIfNeeded(workInProgress, type, current, newProps, renderLanes));
				return null;
			case 27:
				popHostContext(workInProgress);
				renderLanes = rootInstanceStackCursor.current;
				type = workInProgress.type;
				if (null !== current && null != workInProgress.stateNode) current.memoizedProps !== newProps && markUpdate(workInProgress);
				else {
					if (!newProps) {
						if (null === workInProgress.stateNode) throw Error(formatProdErrorMessage(166));
						bubbleProperties(workInProgress);
						workInProgress.subtreeFlags &= -33554433;
						return null;
					}
					current = contextStackCursor.current;
					popHydrationState(workInProgress) ? prepareToHydrateHostInstance(workInProgress, current) : (current = resolveSingletonInstance(type, newProps, renderLanes), workInProgress.stateNode = current, markUpdate(workInProgress));
				}
				bubbleProperties(workInProgress);
				workInProgress.subtreeFlags &= -33554433;
				return null;
			case 5:
				popHostContext(workInProgress);
				type = workInProgress.type;
				if (null !== current && null != workInProgress.stateNode) current.memoizedProps !== newProps && markUpdate(workInProgress);
				else {
					if (!newProps) {
						if (null === workInProgress.stateNode) throw Error(formatProdErrorMessage(166));
						bubbleProperties(workInProgress);
						workInProgress.subtreeFlags &= -33554433;
						return null;
					}
					nextResource = contextStackCursor.current;
					if (popHydrationState(workInProgress)) prepareToHydrateHostInstance(workInProgress, nextResource);
					else {
						var ownerDocument = getOwnerDocumentFromRootContainer(rootInstanceStackCursor.current);
						switch (nextResource) {
							case 1:
								nextResource = ownerDocument.createElementNS("http://www.w3.org/2000/svg", type);
								break;
							case 2:
								nextResource = ownerDocument.createElementNS("http://www.w3.org/1998/Math/MathML", type);
								break;
							default: switch (type) {
								case "svg":
									nextResource = ownerDocument.createElementNS("http://www.w3.org/2000/svg", type);
									break;
								case "math":
									nextResource = ownerDocument.createElementNS("http://www.w3.org/1998/Math/MathML", type);
									break;
								case "script":
									nextResource = ownerDocument.createElement("div");
									nextResource.innerHTML = "<script><\/script>";
									nextResource = nextResource.removeChild(nextResource.firstChild);
									break;
								case "select":
									nextResource = "string" === typeof newProps.is ? ownerDocument.createElement("select", { is: newProps.is }) : ownerDocument.createElement("select");
									newProps.multiple ? nextResource.multiple = !0 : newProps.size && (nextResource.size = newProps.size);
									break;
								default: nextResource = "string" === typeof newProps.is ? ownerDocument.createElement(type, { is: newProps.is }) : ownerDocument.createElement(type);
							}
						}
						nextResource[internalInstanceKey] = workInProgress;
						nextResource[internalPropsKey] = newProps;
						a: for (ownerDocument = workInProgress.child; null !== ownerDocument;) {
							if (5 === ownerDocument.tag || 6 === ownerDocument.tag) nextResource.appendChild(ownerDocument.stateNode);
							else if (4 !== ownerDocument.tag && 27 !== ownerDocument.tag && null !== ownerDocument.child) {
								ownerDocument.child.return = ownerDocument;
								ownerDocument = ownerDocument.child;
								continue;
							}
							if (ownerDocument === workInProgress) break a;
							for (; null === ownerDocument.sibling;) {
								if (null === ownerDocument.return || ownerDocument.return === workInProgress) break a;
								ownerDocument = ownerDocument.return;
							}
							ownerDocument.sibling.return = ownerDocument.return;
							ownerDocument = ownerDocument.sibling;
						}
						workInProgress.stateNode = nextResource;
						a: switch (setInitialProperties(nextResource, type, newProps), type) {
							case "button":
							case "input":
							case "select":
							case "textarea":
								newProps = !!newProps.autoFocus;
								break a;
							case "img":
								newProps = !0;
								break a;
							default: newProps = !1;
						}
						newProps && markUpdate(workInProgress);
					}
				}
				bubbleProperties(workInProgress);
				workInProgress.subtreeFlags &= -33554433;
				preloadInstanceAndSuspendIfNeeded(workInProgress, workInProgress.type, null === current ? null : current.memoizedProps, workInProgress.pendingProps, renderLanes);
				return null;
			case 6:
				if (current && null != workInProgress.stateNode) current.memoizedProps !== newProps && markUpdate(workInProgress);
				else {
					if ("string" !== typeof newProps && null === workInProgress.stateNode) throw Error(formatProdErrorMessage(166));
					current = rootInstanceStackCursor.current;
					if (popHydrationState(workInProgress)) {
						current = workInProgress.stateNode;
						renderLanes = workInProgress.memoizedProps;
						newProps = null;
						type = hydrationParentFiber;
						if (null !== type) switch (type.tag) {
							case 27:
							case 5: newProps = type.memoizedProps;
						}
						current[internalInstanceKey] = workInProgress;
						current = current.nodeValue === renderLanes || null !== newProps && !0 === newProps.suppressHydrationWarning || checkForUnmatchedText(current.nodeValue, renderLanes) ? !0 : !1;
						current || throwOnHydrationMismatch(workInProgress, !0);
					} else current = getOwnerDocumentFromRootContainer(current).createTextNode(newProps), current[internalInstanceKey] = workInProgress, workInProgress.stateNode = current;
				}
				bubbleProperties(workInProgress);
				return null;
			case 31:
				renderLanes = workInProgress.memoizedState;
				if (null === current || null !== current.memoizedState) {
					newProps = popHydrationState(workInProgress);
					if (null !== renderLanes) {
						if (null === current) {
							if (!newProps) throw Error(formatProdErrorMessage(318));
							current = workInProgress.memoizedState;
							current = null !== current ? current.dehydrated : null;
							if (!current) throw Error(formatProdErrorMessage(557));
							current[internalInstanceKey] = workInProgress;
						} else resetHydrationState(), 0 === (workInProgress.flags & 128) && (workInProgress.memoizedState = null), workInProgress.flags |= 4;
						bubbleProperties(workInProgress);
						current = !1;
					} else renderLanes = upgradeHydrationErrorsToRecoverable(), null !== current && null !== current.memoizedState && (current.memoizedState.hydrationErrors = renderLanes), current = !0;
					if (!current) {
						if (workInProgress.flags & 256) return popSuspenseHandler(workInProgress), workInProgress;
						popSuspenseHandler(workInProgress);
						return null;
					}
					if (0 !== (workInProgress.flags & 128)) throw Error(formatProdErrorMessage(558));
				}
				bubbleProperties(workInProgress);
				return null;
			case 13:
				newProps = workInProgress.memoizedState;
				if (null === current || null !== current.memoizedState && null !== current.memoizedState.dehydrated) {
					type = popHydrationState(workInProgress);
					if (null !== newProps && null !== newProps.dehydrated) {
						if (null === current) {
							if (!type) throw Error(formatProdErrorMessage(318));
							type = workInProgress.memoizedState;
							type = null !== type ? type.dehydrated : null;
							if (!type) throw Error(formatProdErrorMessage(317));
							type[internalInstanceKey] = workInProgress;
						} else resetHydrationState(), 0 === (workInProgress.flags & 128) && (workInProgress.memoizedState = null), workInProgress.flags |= 4;
						bubbleProperties(workInProgress);
						type = !1;
					} else type = upgradeHydrationErrorsToRecoverable(), null !== current && null !== current.memoizedState && (current.memoizedState.hydrationErrors = type), type = !0;
					if (!type) {
						if (workInProgress.flags & 256) return popSuspenseHandler(workInProgress), workInProgress;
						popSuspenseHandler(workInProgress);
						return null;
					}
				}
				popSuspenseHandler(workInProgress);
				if (0 !== (workInProgress.flags & 128)) return workInProgress.lanes = renderLanes, workInProgress;
				renderLanes = null !== newProps;
				current = null !== current && null !== current.memoizedState;
				renderLanes && (newProps = workInProgress.child, type = null, null !== newProps.alternate && null !== newProps.alternate.memoizedState && null !== newProps.alternate.memoizedState.cachePool && (type = newProps.alternate.memoizedState.cachePool.pool), nextResource = null, null !== newProps.memoizedState && null !== newProps.memoizedState.cachePool && (nextResource = newProps.memoizedState.cachePool.pool), nextResource !== type && (newProps.flags |= 2048));
				renderLanes !== current && renderLanes && (workInProgress.child.flags |= 8192);
				scheduleRetryEffect(workInProgress, workInProgress.updateQueue);
				bubbleProperties(workInProgress);
				return null;
			case 4: return popHostContainer(), null === current && listenToAllSupportedEvents(workInProgress.stateNode.containerInfo), workInProgress.flags |= 67108864, bubbleProperties(workInProgress), null;
			case 10: return popProvider(workInProgress.type), bubbleProperties(workInProgress), null;
			case 19:
				popSuspenseListContext(workInProgress);
				newProps = workInProgress.memoizedState;
				if (null === newProps) return bubbleProperties(workInProgress), null;
				type = 0 !== (workInProgress.flags & 128);
				nextResource = newProps.rendering;
				if (null === nextResource) if (type) cutOffTailIfNeeded(newProps, !1);
				else {
					if (0 !== workInProgressRootExitStatus || null !== current && 0 !== (current.flags & 128)) for (current = workInProgress.child; null !== current;) {
						nextResource = findFirstSuspended(current);
						if (null !== nextResource) {
							workInProgress.flags |= 128;
							cutOffTailIfNeeded(newProps, !1);
							current = nextResource.updateQueue;
							workInProgress.updateQueue = current;
							scheduleRetryEffect(workInProgress, current);
							workInProgress.subtreeFlags = 0;
							current = renderLanes;
							for (renderLanes = workInProgress.child; null !== renderLanes;) resetWorkInProgress(renderLanes, current), renderLanes = renderLanes.sibling;
							pushSuspenseListContext(workInProgress, suspenseStackCursor.current & 1 | 2);
							isHydrating && pushTreeFork(workInProgress, newProps.treeForkCount);
							return workInProgress.child;
						}
						current = current.sibling;
					}
					null !== newProps.tail && now() > workInProgressRootRenderTargetTime && (workInProgress.flags |= 128, type = !0, cutOffTailIfNeeded(newProps, !1), workInProgress.lanes = 4194304);
				}
				else {
					if (!type) if (current = findFirstSuspended(nextResource), null !== current) {
						if (workInProgress.flags |= 128, type = !0, current = current.updateQueue, workInProgress.updateQueue = current, scheduleRetryEffect(workInProgress, current), cutOffTailIfNeeded(newProps, !0), null === newProps.tail && "collapsed" !== newProps.tailMode && "visible" !== newProps.tailMode && !nextResource.alternate && !isHydrating) return bubbleProperties(workInProgress), null;
					} else 2 * now() - newProps.renderingStartTime > workInProgressRootRenderTargetTime && 536870912 !== renderLanes && (workInProgress.flags |= 128, type = !0, cutOffTailIfNeeded(newProps, !1), workInProgress.lanes = 4194304);
					newProps.isBackwards ? (nextResource.sibling = workInProgress.child, workInProgress.child = nextResource) : (current = newProps.last, null !== current ? current.sibling = nextResource : workInProgress.child = nextResource, newProps.last = nextResource);
				}
				if (null !== newProps.tail) {
					current = newProps.tail;
					a: {
						for (renderLanes = current; null !== renderLanes;) {
							if (null !== renderLanes.alternate) {
								renderLanes = !1;
								break a;
							}
							renderLanes = renderLanes.sibling;
						}
						renderLanes = !0;
					}
					newProps.rendering = current;
					newProps.tail = current.sibling;
					newProps.renderingStartTime = now();
					current.sibling = null;
					nextResource = suspenseStackCursor.current;
					nextResource = type ? nextResource & 1 | 2 : nextResource & 1;
					"visible" === newProps.tailMode || "collapsed" === newProps.tailMode || !renderLanes || isHydrating ? pushSuspenseListContext(workInProgress, nextResource) : (renderLanes = nextResource, push(suspenseHandlerStackCursor, workInProgress), push(suspenseStackCursor, renderLanes), null === shellBoundary && (shellBoundary = workInProgress));
					isHydrating && pushTreeFork(workInProgress, newProps.treeForkCount);
					return current;
				}
				bubbleProperties(workInProgress);
				return null;
			case 22:
			case 23: return popSuspenseHandler(workInProgress), popHiddenContext(), newProps = null !== workInProgress.memoizedState, null !== current ? null !== current.memoizedState !== newProps && (workInProgress.flags |= 8192) : newProps && (workInProgress.flags |= 8192), newProps ? 0 !== (renderLanes & 536870912) && 0 === (workInProgress.flags & 128) && (bubbleProperties(workInProgress), workInProgress.subtreeFlags & 6 && (workInProgress.flags |= 8192)) : bubbleProperties(workInProgress), renderLanes = workInProgress.updateQueue, null !== renderLanes && scheduleRetryEffect(workInProgress, renderLanes.retryQueue), renderLanes = null, null !== current && null !== current.memoizedState && null !== current.memoizedState.cachePool && (renderLanes = current.memoizedState.cachePool.pool), newProps = null, null !== workInProgress.memoizedState && null !== workInProgress.memoizedState.cachePool && (newProps = workInProgress.memoizedState.cachePool.pool), newProps !== renderLanes && (workInProgress.flags |= 2048), null !== current && pop(resumedCache), null;
			case 24: return renderLanes = null, null !== current && (renderLanes = current.memoizedState.cache), workInProgress.memoizedState.cache !== renderLanes && (workInProgress.flags |= 2048), popProvider(CacheContext), bubbleProperties(workInProgress), null;
			case 25: return null;
			case 30: return workInProgress.flags |= 33554432, bubbleProperties(workInProgress), null;
		}
		throw Error(formatProdErrorMessage(156, workInProgress.tag));
	}
	function unwindWork(current, workInProgress) {
		popTreeContext(workInProgress);
		switch (workInProgress.tag) {
			case 1: return current = workInProgress.flags, current & 65536 ? (workInProgress.flags = current & -65537 | 128, workInProgress) : null;
			case 3: return popProvider(CacheContext), popHostContainer(), current = workInProgress.flags, 0 !== (current & 65536) && 0 === (current & 128) ? (workInProgress.flags = current & -65537 | 128, workInProgress) : null;
			case 26:
			case 27:
			case 5: return popHostContext(workInProgress), null;
			case 31:
				if (null !== workInProgress.memoizedState) {
					popSuspenseHandler(workInProgress);
					if (null === workInProgress.alternate) throw Error(formatProdErrorMessage(340));
					resetHydrationState();
				}
				current = workInProgress.flags;
				return current & 65536 ? (workInProgress.flags = current & -65537 | 128, workInProgress) : null;
			case 13:
				popSuspenseHandler(workInProgress);
				current = workInProgress.memoizedState;
				if (null !== current && null !== current.dehydrated) {
					if (null === workInProgress.alternate) throw Error(formatProdErrorMessage(340));
					resetHydrationState();
				}
				current = workInProgress.flags;
				return current & 65536 ? (workInProgress.flags = current & -65537 | 128, workInProgress) : null;
			case 19: return popSuspenseListContext(workInProgress), current = workInProgress.flags, current & 65536 ? (workInProgress.flags = current & -65537 | 128, current = workInProgress.memoizedState, null !== current && (current.rendering = null, current.tail = null), workInProgress.flags |= 4, workInProgress) : null;
			case 4: return popHostContainer(), null;
			case 10: return popProvider(workInProgress.type), null;
			case 22:
			case 23: return popSuspenseHandler(workInProgress), popHiddenContext(), null !== current && pop(resumedCache), current = workInProgress.flags, current & 65536 ? (workInProgress.flags = current & -65537 | 128, workInProgress) : null;
			case 24: return popProvider(CacheContext), null;
			case 25: return null;
			default: return null;
		}
	}
	function unwindInterruptedWork(current, interruptedWork) {
		popTreeContext(interruptedWork);
		switch (interruptedWork.tag) {
			case 3:
				popProvider(CacheContext);
				popHostContainer();
				break;
			case 26:
			case 27:
			case 5:
				popHostContext(interruptedWork);
				break;
			case 4:
				popHostContainer();
				break;
			case 31:
				null !== interruptedWork.memoizedState && popSuspenseHandler(interruptedWork);
				break;
			case 13:
				popSuspenseHandler(interruptedWork);
				break;
			case 19:
				popSuspenseListContext(interruptedWork);
				break;
			case 10:
				popProvider(interruptedWork.type);
				break;
			case 22:
			case 23:
				popSuspenseHandler(interruptedWork);
				popHiddenContext();
				null !== current && pop(resumedCache);
				break;
			case 24: popProvider(CacheContext);
		}
	}
	function commitHookEffectListMount(flags, finishedWork) {
		try {
			var updateQueue = finishedWork.updateQueue, lastEffect = null !== updateQueue ? updateQueue.lastEffect : null;
			if (null !== lastEffect) {
				var firstEffect = lastEffect.next;
				updateQueue = firstEffect;
				do {
					if ((updateQueue.tag & flags) === flags) {
						lastEffect = void 0;
						var create = updateQueue.create, inst = updateQueue.inst;
						lastEffect = create();
						inst.destroy = lastEffect;
					}
					updateQueue = updateQueue.next;
				} while (updateQueue !== firstEffect);
			}
		} catch (error) {
			captureCommitPhaseError(finishedWork, finishedWork.return, error);
		}
	}
	function commitHookEffectListUnmount(flags, finishedWork, nearestMountedAncestor$jscomp$0) {
		try {
			var updateQueue = finishedWork.updateQueue, lastEffect = null !== updateQueue ? updateQueue.lastEffect : null;
			if (null !== lastEffect) {
				var firstEffect = lastEffect.next;
				updateQueue = firstEffect;
				do {
					if ((updateQueue.tag & flags) === flags) {
						var inst = updateQueue.inst, destroy = inst.destroy;
						if (void 0 !== destroy) {
							inst.destroy = void 0;
							lastEffect = finishedWork;
							var nearestMountedAncestor = nearestMountedAncestor$jscomp$0, destroy_ = destroy;
							try {
								destroy_();
							} catch (error) {
								captureCommitPhaseError(lastEffect, nearestMountedAncestor, error);
							}
						}
					}
					updateQueue = updateQueue.next;
				} while (updateQueue !== firstEffect);
			}
		} catch (error) {
			captureCommitPhaseError(finishedWork, finishedWork.return, error);
		}
	}
	function commitClassCallbacks(finishedWork) {
		var updateQueue = finishedWork.updateQueue;
		if (null !== updateQueue) {
			var instance = finishedWork.stateNode;
			try {
				commitCallbacks(updateQueue, instance);
			} catch (error) {
				captureCommitPhaseError(finishedWork, finishedWork.return, error);
			}
		}
	}
	function safelyCallComponentWillUnmount(current, nearestMountedAncestor, instance) {
		instance.props = resolveClassComponentProps(current.type, current.memoizedProps);
		instance.state = current.memoizedState;
		try {
			instance.componentWillUnmount();
		} catch (error) {
			captureCommitPhaseError(current, nearestMountedAncestor, error);
		}
	}
	function safelyAttachRef(current, nearestMountedAncestor) {
		try {
			var ref = current.ref;
			if (null !== ref) {
				switch (current.tag) {
					case 26:
					case 27:
					case 5:
						var instanceToUse = current.stateNode;
						break;
					case 30:
						var instance = current.stateNode, name = getViewTransitionName(current.memoizedProps, instance);
						if (null === instance.ref || instance.ref.name !== name) instance.ref = createViewTransitionInstance(name);
						instanceToUse = instance.ref;
						break;
					case 7:
						if (null === current.stateNode) {
							var fragmentInstance = new FragmentInstance(current);
							traverseVisibleInstancesAndTextInstances(current.child, !1, addFragmentHandleToFiber, fragmentInstance, void 0, void 0);
							current.stateNode = fragmentInstance;
						}
						instanceToUse = current.stateNode;
						break;
					default: instanceToUse = current.stateNode;
				}
				"function" === typeof ref ? current.refCleanup = ref(instanceToUse) : ref.current = instanceToUse;
			}
		} catch (error) {
			captureCommitPhaseError(current, nearestMountedAncestor, error);
		}
	}
	function safelyDetachRef(current, nearestMountedAncestor) {
		var ref = current.ref, refCleanup = current.refCleanup;
		if (null !== ref) if ("function" === typeof refCleanup) try {
			refCleanup();
		} catch (error) {
			captureCommitPhaseError(current, nearestMountedAncestor, error);
		} finally {
			current.refCleanup = null, current = current.alternate, null != current && (current.refCleanup = null);
		}
		else if ("function" === typeof ref) try {
			ref(null);
		} catch (error$148) {
			captureCommitPhaseError(current, nearestMountedAncestor, error$148);
		}
		else ref.current = null;
	}
	function commitNewChildToFragmentInstances(fiber, parentFragmentInstances) {
		if ((5 === fiber.tag || 27 === fiber.tag || 6 === fiber.tag) && null === fiber.alternate && null !== parentFragmentInstances) for (var i = 0; i < parentFragmentInstances.length; i++) commitNewChildToFragmentInstance(fiber.stateNode, parentFragmentInstances[i]);
	}
	function commitFragmentInstanceInsertionEffects(fiber) {
		for (var parent = fiber.return; null !== parent;) {
			isFragmentInstanceParent(parent) && commitNewChildToFragmentInstance(fiber.stateNode, parent.stateNode);
			if (isFragmentInstanceHostBoundary(parent)) break;
			parent = parent.return;
		}
	}
	function commitFragmentInstanceDeletionEffects(fiber) {
		for (var parent = fiber.return; null !== parent;) {
			isFragmentInstanceParent(parent) && deleteChildFromFragmentInstance(fiber.stateNode, parent.stateNode);
			if (isFragmentInstanceHostBoundary(parent)) break;
			parent = parent.return;
		}
	}
	function isFragmentInstanceHostBoundary(fiber) {
		return 5 === fiber.tag || 3 === fiber.tag || 27 === fiber.tag;
	}
	function isFragmentInstanceParent(fiber) {
		return fiber && 7 === fiber.tag && null !== fiber.stateNode;
	}
	function commitHostMount(finishedWork) {
		var type = finishedWork.type, props = finishedWork.memoizedProps, instance = finishedWork.stateNode;
		try {
			a: switch (type) {
				case "button":
				case "input":
				case "select":
				case "textarea":
					props.autoFocus && instance.focus();
					break a;
				case "img": props.src ? instance.src = props.src : props.srcSet && (instance.srcset = props.srcSet);
			}
		} catch (error) {
			captureCommitPhaseError(finishedWork, finishedWork.return, error);
		}
	}
	function commitHostUpdate(finishedWork, newProps, oldProps) {
		try {
			var domElement = finishedWork.stateNode;
			updateProperties(domElement, finishedWork.type, oldProps, newProps);
			domElement[internalPropsKey] = newProps;
		} catch (error) {
			captureCommitPhaseError(finishedWork, finishedWork.return, error);
		}
	}
	function isHostParent(fiber) {
		return 5 === fiber.tag || 3 === fiber.tag || 26 === fiber.tag || 27 === fiber.tag && isSingletonScope(fiber.type) || 4 === fiber.tag;
	}
	function getHostSibling(fiber) {
		a: for (;;) {
			for (; null === fiber.sibling;) {
				if (null === fiber.return || isHostParent(fiber.return)) return null;
				fiber = fiber.return;
			}
			fiber.sibling.return = fiber.return;
			for (fiber = fiber.sibling; 5 !== fiber.tag && 6 !== fiber.tag && 18 !== fiber.tag;) {
				if (27 === fiber.tag && isSingletonScope(fiber.type)) continue a;
				if (fiber.flags & 2) continue a;
				if (null === fiber.child || 4 === fiber.tag) continue a;
				else fiber.child.return = fiber, fiber = fiber.child;
			}
			if (!(fiber.flags & 2)) return fiber.stateNode;
		}
	}
	function insertOrAppendPlacementNodeIntoContainer(node, before, parent, parentFragmentInstances) {
		var tag = node.tag;
		if (5 === tag || 6 === tag) tag = node.stateNode, before ? (9 === parent.nodeType ? parent.body : "HTML" === parent.nodeName ? parent.ownerDocument.body : parent).insertBefore(tag, before) : (before = 9 === parent.nodeType ? parent.body : "HTML" === parent.nodeName ? parent.ownerDocument.body : parent, before.appendChild(tag), parent = parent._reactRootContainer, null !== parent && void 0 !== parent || null !== before.onclick || (before.onclick = noop$1)), commitNewChildToFragmentInstances(node, parentFragmentInstances), viewTransitionMutationContext = !0;
		else if (4 !== tag && (27 === tag && (commitNewChildToFragmentInstances(node, parentFragmentInstances), parentFragmentInstances = null, isSingletonScope(node.type) && (parent = node.stateNode, before = null)), node = node.child, null !== node)) for (insertOrAppendPlacementNodeIntoContainer(node, before, parent, parentFragmentInstances), node = node.sibling; null !== node;) insertOrAppendPlacementNodeIntoContainer(node, before, parent, parentFragmentInstances), node = node.sibling;
	}
	function insertOrAppendPlacementNode(node, before, parent, parentFragmentInstances) {
		var tag = node.tag;
		if (5 === tag || 6 === tag) tag = node.stateNode, before ? parent.insertBefore(tag, before) : parent.appendChild(tag), commitNewChildToFragmentInstances(node, parentFragmentInstances), viewTransitionMutationContext = !0;
		else if (4 !== tag && (27 === tag && (commitNewChildToFragmentInstances(node, parentFragmentInstances), parentFragmentInstances = null, isSingletonScope(node.type) && (parent = node.stateNode)), node = node.child, null !== node)) for (insertOrAppendPlacementNode(node, before, parent, parentFragmentInstances), node = node.sibling; null !== node;) insertOrAppendPlacementNode(node, before, parent, parentFragmentInstances), node = node.sibling;
	}
	function commitHostSingletonAcquisition(finishedWork) {
		var singleton = finishedWork.stateNode, props = finishedWork.memoizedProps;
		try {
			for (var type = finishedWork.type, attributes = singleton.attributes; attributes.length;) singleton.removeAttributeNode(attributes[0]);
			setInitialProperties(singleton, type, props);
			singleton[internalInstanceKey] = finishedWork;
			singleton[internalPropsKey] = props;
		} catch (error) {
			captureCommitPhaseError(finishedWork, finishedWork.return, error);
		}
	}
	var shouldStartViewTransition = !1;
	var appearingViewTransitions = null;
	function trackEnterViewTransitions(placement) {
		if (30 === placement.tag || 0 !== (placement.subtreeFlags & 33554432)) shouldStartViewTransition = !0;
	}
	var viewTransitionCancelableChildren = null;
	function pushViewTransitionCancelableScope() {
		var prevChildren = viewTransitionCancelableChildren;
		viewTransitionCancelableChildren = null;
		return prevChildren;
	}
	var viewTransitionHostInstanceIdx = 0;
	function applyViewTransitionToHostInstances(fiber, name, className, collectMeasurements, stopAtNestedViewTransitions) {
		viewTransitionHostInstanceIdx = 0;
		return applyViewTransitionToHostInstancesRecursive(fiber.child, name, className, collectMeasurements, stopAtNestedViewTransitions);
	}
	function applyViewTransitionToHostInstancesRecursive(child, name, className, collectMeasurements, stopAtNestedViewTransitions) {
		for (var inViewport = !1; null !== child;) {
			if (5 === child.tag) {
				var instance = child.stateNode;
				if (null !== collectMeasurements) {
					var measurement = measureInstance(instance);
					collectMeasurements.push(measurement);
					measurement.view && (inViewport = !0);
				} else inViewport || measureInstance(instance).view && (inViewport = !0);
				shouldStartViewTransition = !0;
				applyViewTransitionName(instance, 0 === viewTransitionHostInstanceIdx ? name : name + "_" + viewTransitionHostInstanceIdx, className);
				viewTransitionHostInstanceIdx++;
			} else if (22 !== child.tag || null === child.memoizedState) 30 === child.tag && stopAtNestedViewTransitions || applyViewTransitionToHostInstancesRecursive(child.child, name, className, collectMeasurements, stopAtNestedViewTransitions) && (inViewport = !0);
			child = child.sibling;
		}
		return inViewport;
	}
	function restoreViewTransitionOnHostInstances(child, stopAtNestedViewTransitions) {
		for (; null !== child;) {
			if (5 === child.tag) restoreViewTransitionName(child.stateNode, child.memoizedProps);
			else if (22 !== child.tag || null === child.memoizedState) 30 === child.tag && stopAtNestedViewTransitions || restoreViewTransitionOnHostInstances(child.child, stopAtNestedViewTransitions);
			child = child.sibling;
		}
	}
	function commitAppearingPairViewTransitions(placement) {
		if (0 !== (placement.subtreeFlags & 18874368)) for (placement = placement.child; null !== placement;) {
			if (22 !== placement.tag || null === placement.memoizedState) {
				if (commitAppearingPairViewTransitions(placement), 30 === placement.tag && 0 !== (placement.flags & 18874368) && placement.stateNode.paired) {
					var props = placement.memoizedProps;
					if (null == props.name || "auto" === props.name) throw Error(formatProdErrorMessage(544));
					var name = props.name;
					props = getViewTransitionClassName(props.default, props.share);
					"none" !== props && (applyViewTransitionToHostInstances(placement, name, props, null, !1) || restoreViewTransitionOnHostInstances(placement.child, !1));
				}
			}
			placement = placement.sibling;
		}
	}
	function commitEnterViewTransitions(placement, gesture) {
		if (30 === placement.tag) {
			var state = placement.stateNode, props = placement.memoizedProps, name = getViewTransitionName(props, state), className = getViewTransitionClassName(props.default, state.paired ? props.share : props.enter);
			"none" !== className ? applyViewTransitionToHostInstances(placement, name, className, null, !1) ? (commitAppearingPairViewTransitions(placement), state.paired || gesture || scheduleViewTransitionEvent(placement, props.onEnter)) : restoreViewTransitionOnHostInstances(placement.child, !1) : commitAppearingPairViewTransitions(placement);
		} else if (0 !== (placement.subtreeFlags & 33554432)) for (placement = placement.child; null !== placement;) commitEnterViewTransitions(placement, gesture), placement = placement.sibling;
		else commitAppearingPairViewTransitions(placement);
	}
	function commitDeletedPairViewTransitions(deletion) {
		if (null !== appearingViewTransitions && 0 !== appearingViewTransitions.size) {
			var pairs = appearingViewTransitions;
			if (0 !== (deletion.subtreeFlags & 18874368)) for (deletion = deletion.child; null !== deletion;) {
				if (22 !== deletion.tag || null === deletion.memoizedState) {
					if (30 === deletion.tag && 0 !== (deletion.flags & 18874368)) {
						var props = deletion.memoizedProps, name = props.name;
						if (null != name && "auto" !== name) {
							var pair = pairs.get(name);
							if (void 0 !== pair) {
								var className = getViewTransitionClassName(props.default, props.share);
								"none" !== className && (applyViewTransitionToHostInstances(deletion, name, className, null, !1) ? (className = deletion.stateNode, pair.paired = className, className.paired = pair, scheduleViewTransitionEvent(deletion, props.onShare)) : restoreViewTransitionOnHostInstances(deletion.child, !1));
								pairs.delete(name);
								if (0 === pairs.size) break;
							}
						}
					}
					commitDeletedPairViewTransitions(deletion);
				}
				deletion = deletion.sibling;
			}
		}
	}
	function commitExitViewTransitions(deletion) {
		if (30 === deletion.tag) {
			var props = deletion.memoizedProps, name = getViewTransitionName(props, deletion.stateNode), pair = null !== appearingViewTransitions ? appearingViewTransitions.get(name) : void 0, className = getViewTransitionClassName(props.default, void 0 !== pair ? props.share : props.exit);
			"none" !== className && (applyViewTransitionToHostInstances(deletion, name, className, null, !1) ? void 0 !== pair ? (className = deletion.stateNode, pair.paired = className, className.paired = pair, appearingViewTransitions.delete(name), scheduleViewTransitionEvent(deletion, props.onShare)) : scheduleViewTransitionEvent(deletion, props.onExit) : restoreViewTransitionOnHostInstances(deletion.child, !1));
			null !== appearingViewTransitions && commitDeletedPairViewTransitions(deletion);
		} else if (0 !== (deletion.subtreeFlags & 33554432)) for (deletion = deletion.child; null !== deletion;) commitExitViewTransitions(deletion), deletion = deletion.sibling;
		else null !== appearingViewTransitions && commitDeletedPairViewTransitions(deletion);
	}
	function commitNestedViewTransitions(changedParent) {
		for (changedParent = changedParent.child; null !== changedParent;) {
			if (30 === changedParent.tag) {
				var props = changedParent.memoizedProps, name = getViewTransitionName(props, changedParent.stateNode);
				props = getViewTransitionClassName(props.default, props.update);
				changedParent.flags &= -5;
				"none" !== props && applyViewTransitionToHostInstances(changedParent, name, props, changedParent.memoizedState = [], !1);
			} else 0 !== (changedParent.subtreeFlags & 33554432) && commitNestedViewTransitions(changedParent);
			changedParent = changedParent.sibling;
		}
	}
	function restorePairedViewTransitions(parent) {
		if (0 !== (parent.subtreeFlags & 18874368)) for (parent = parent.child; null !== parent;) {
			if (22 !== parent.tag || null === parent.memoizedState) {
				if (30 === parent.tag && 0 !== (parent.flags & 18874368)) {
					var instance = parent.stateNode;
					null !== instance.paired && (instance.paired = null, restoreViewTransitionOnHostInstances(parent.child, !1));
				}
				restorePairedViewTransitions(parent);
			}
			parent = parent.sibling;
		}
	}
	function restoreEnterOrExitViewTransitions(fiber) {
		if (30 === fiber.tag) fiber.stateNode.paired = null, restoreViewTransitionOnHostInstances(fiber.child, !1), restorePairedViewTransitions(fiber);
		else if (0 !== (fiber.subtreeFlags & 33554432)) for (fiber = fiber.child; null !== fiber;) restoreEnterOrExitViewTransitions(fiber), fiber = fiber.sibling;
		else restorePairedViewTransitions(fiber);
	}
	function restoreNestedViewTransitions(changedParent) {
		for (changedParent = changedParent.child; null !== changedParent;) 30 === changedParent.tag ? restoreViewTransitionOnHostInstances(changedParent.child, !1) : 0 !== (changedParent.subtreeFlags & 33554432) && restoreNestedViewTransitions(changedParent), changedParent = changedParent.sibling;
	}
	function measureViewTransitionHostInstancesRecursive(parentViewTransition, child, newName, oldName, className, previousMeasurements, stopAtNestedViewTransitions) {
		for (var inViewport = !1; null !== child;) {
			if (5 === child.tag) {
				var instance = child.stateNode;
				if (null !== previousMeasurements && viewTransitionHostInstanceIdx < previousMeasurements.length) {
					var previousMeasurement = previousMeasurements[viewTransitionHostInstanceIdx], nextMeasurement = measureInstance(instance);
					if (previousMeasurement.view || nextMeasurement.view) inViewport = !0;
					var JSCompiler_temp;
					if (JSCompiler_temp = 0 === (parentViewTransition.flags & 4)) if (nextMeasurement.clip) JSCompiler_temp = !0;
					else {
						JSCompiler_temp = previousMeasurement.rect;
						var newRect = nextMeasurement.rect;
						JSCompiler_temp = JSCompiler_temp.y !== newRect.y || JSCompiler_temp.x !== newRect.x || JSCompiler_temp.height !== newRect.height || JSCompiler_temp.width !== newRect.width;
					}
					JSCompiler_temp && (parentViewTransition.flags |= 4);
					nextMeasurement.abs ? nextMeasurement = !previousMeasurement.abs : (previousMeasurement = previousMeasurement.rect, nextMeasurement = nextMeasurement.rect, nextMeasurement = previousMeasurement.height !== nextMeasurement.height || previousMeasurement.width !== nextMeasurement.width);
					nextMeasurement && (parentViewTransition.flags |= 32);
				} else parentViewTransition.flags |= 32;
				0 !== (parentViewTransition.flags & 4) && applyViewTransitionName(instance, 0 === viewTransitionHostInstanceIdx ? newName : newName + "_" + viewTransitionHostInstanceIdx, className);
				inViewport && 0 !== (parentViewTransition.flags & 4) || (null === viewTransitionCancelableChildren && (viewTransitionCancelableChildren = []), viewTransitionCancelableChildren.push(instance, 0 === viewTransitionHostInstanceIdx ? oldName : oldName + "_" + viewTransitionHostInstanceIdx, child.memoizedProps));
				viewTransitionHostInstanceIdx++;
			} else if (22 !== child.tag || null === child.memoizedState) 30 === child.tag && stopAtNestedViewTransitions ? parentViewTransition.flags |= child.flags & 32 : measureViewTransitionHostInstancesRecursive(parentViewTransition, child.child, newName, oldName, className, previousMeasurements, stopAtNestedViewTransitions) && (inViewport = !0);
			child = child.sibling;
		}
		return inViewport;
	}
	function measureNestedViewTransitions(changedParent, gesture) {
		for (changedParent = changedParent.child; null !== changedParent;) {
			if (30 === changedParent.tag) {
				var props = changedParent.memoizedProps, state = changedParent.stateNode, name = getViewTransitionName(props, state), className = getViewTransitionClassName(props.default, props.update);
				if (gesture) {
					state = state.clones;
					var previousMeasurements = null === state ? null : state.map(measureClonedInstance);
				} else previousMeasurements = changedParent.memoizedState, changedParent.memoizedState = null;
				state = changedParent;
				var child = changedParent.child;
				viewTransitionHostInstanceIdx = 0;
				name = measureViewTransitionHostInstancesRecursive(state, child, name, name, className, previousMeasurements, !1);
				0 !== (changedParent.flags & 4) && name && (gesture || scheduleViewTransitionEvent(changedParent, props.onUpdate));
			} else 0 !== (changedParent.subtreeFlags & 33554432) && measureNestedViewTransitions(changedParent, gesture);
			changedParent = changedParent.sibling;
		}
	}
	var offscreenSubtreeIsHidden = !1;
	var offscreenSubtreeWasHidden = !1;
	var offscreenDirectParentIsHidden = !1;
	var needsFormReset = !1;
	var PossiblyWeakSet = "function" === typeof WeakSet ? WeakSet : Set;
	var nextEffect = null;
	var viewTransitionContextChanged = !1;
	var inUpdateViewTransition = !1;
	var rootViewTransitionAffected = !1;
	var rootViewTransitionNameCanceled = !1;
	function commitBeforeMutationEffects(root, firstChild, committedLanes) {
		root = root.containerInfo;
		eventsEnabled = _enabled;
		root = getActiveElementDeep(root);
		if (hasSelectionCapabilities(root)) {
			if ("selectionStart" in root) var JSCompiler_temp = {
				start: root.selectionStart,
				end: root.selectionEnd
			};
			else a: {
				JSCompiler_temp = (JSCompiler_temp = root.ownerDocument) && JSCompiler_temp.defaultView || window;
				var selection = JSCompiler_temp.getSelection && JSCompiler_temp.getSelection();
				if (selection && 0 !== selection.rangeCount) {
					JSCompiler_temp = selection.anchorNode;
					var anchorOffset = selection.anchorOffset, focusNode = selection.focusNode;
					selection = selection.focusOffset;
					try {
						JSCompiler_temp.nodeType, focusNode.nodeType;
					} catch (e$21) {
						JSCompiler_temp = null;
						break a;
					}
					var length = 0, start = -1, end = -1, indexWithinAnchor = 0, indexWithinFocus = 0, node = root, parentNode = null;
					b: for (;;) {
						for (var next;;) {
							node !== JSCompiler_temp || 0 !== anchorOffset && 3 !== node.nodeType || (start = length + anchorOffset);
							node !== focusNode || 0 !== selection && 3 !== node.nodeType || (end = length + selection);
							3 === node.nodeType && (length += node.nodeValue.length);
							if (null === (next = node.firstChild)) break;
							parentNode = node;
							node = next;
						}
						for (;;) {
							if (node === root) break b;
							parentNode === JSCompiler_temp && ++indexWithinAnchor === anchorOffset && (start = length);
							parentNode === focusNode && ++indexWithinFocus === selection && (end = length);
							if (null !== (next = node.nextSibling)) break;
							node = parentNode;
							parentNode = node.parentNode;
						}
						node = next;
					}
					JSCompiler_temp = -1 === start || -1 === end ? null : {
						start,
						end
					};
				} else JSCompiler_temp = null;
			}
			JSCompiler_temp = JSCompiler_temp || {
				start: 0,
				end: 0
			};
		} else JSCompiler_temp = null;
		selectionInformation = {
			focusedElem: root,
			selectionRange: JSCompiler_temp
		};
		_enabled = !1;
		committedLanes = (committedLanes & 335544064) === committedLanes;
		nextEffect = firstChild;
		for (firstChild = committedLanes ? 9270 : 1024; null !== nextEffect;) {
			root = nextEffect;
			if (committedLanes && (JSCompiler_temp = root.deletions, null !== JSCompiler_temp)) for (anchorOffset = 0; anchorOffset < JSCompiler_temp.length; anchorOffset++) committedLanes && commitExitViewTransitions(JSCompiler_temp[anchorOffset]);
			if (null === root.alternate && 0 !== (root.flags & 2)) committedLanes && trackEnterViewTransitions(root), commitBeforeMutationEffects_complete(committedLanes);
			else {
				if (22 === root.tag) {
					if (JSCompiler_temp = root.alternate, null !== root.memoizedState) {
						null !== JSCompiler_temp && null === JSCompiler_temp.memoizedState && committedLanes && commitExitViewTransitions(JSCompiler_temp);
						commitBeforeMutationEffects_complete(committedLanes);
						continue;
					} else if (null !== JSCompiler_temp && null !== JSCompiler_temp.memoizedState) {
						committedLanes && trackEnterViewTransitions(root);
						commitBeforeMutationEffects_complete(committedLanes);
						continue;
					}
				}
				JSCompiler_temp = root.child;
				0 !== (root.subtreeFlags & firstChild) && null !== JSCompiler_temp ? (JSCompiler_temp.return = root, nextEffect = JSCompiler_temp) : (committedLanes && commitNestedViewTransitions(root), commitBeforeMutationEffects_complete(committedLanes));
			}
		}
		appearingViewTransitions = null;
	}
	function commitBeforeMutationEffects_complete(isViewTransitionEligible$jscomp$0) {
		for (; null !== nextEffect;) {
			var fiber = nextEffect, isViewTransitionEligible = isViewTransitionEligible$jscomp$0, current = fiber.alternate, flags = fiber.flags;
			switch (fiber.tag) {
				case 0:
				case 11:
				case 15: break;
				case 1:
					if (0 !== (flags & 1024) && null !== current) {
						isViewTransitionEligible = void 0;
						flags = current.memoizedProps;
						current = current.memoizedState;
						var instance = fiber.stateNode;
						try {
							var resolvedPrevProps = resolveClassComponentProps(fiber.type, flags);
							isViewTransitionEligible = instance.getSnapshotBeforeUpdate(resolvedPrevProps, current);
							instance.__reactInternalSnapshotBeforeUpdate = isViewTransitionEligible;
						} catch (error) {
							captureCommitPhaseError(fiber, fiber.return, error);
						}
					}
					break;
				case 3:
					if (0 !== (flags & 1024)) {
						if (current = fiber.stateNode.containerInfo, isViewTransitionEligible = current.nodeType, 9 === isViewTransitionEligible) clearContainerSparingly(current);
						else if (1 === isViewTransitionEligible) switch (current.nodeName) {
							case "HEAD":
							case "HTML":
							case "BODY":
								clearContainerSparingly(current);
								break;
							default: current.textContent = "";
						}
					}
					break;
				case 5:
				case 26:
				case 27:
				case 6:
				case 4:
				case 17: break;
				case 30:
					isViewTransitionEligible && null !== current && (isViewTransitionEligible = getViewTransitionName(current.memoizedProps, current.stateNode), flags = fiber.memoizedProps, flags = getViewTransitionClassName(flags.default, flags.update), "none" !== flags && applyViewTransitionToHostInstances(current, isViewTransitionEligible, flags, current.memoizedState = [], !0));
					break;
				default: if (0 !== (flags & 1024)) throw Error(formatProdErrorMessage(163));
			}
			current = fiber.sibling;
			if (null !== current) {
				current.return = fiber.return;
				nextEffect = current;
				break;
			}
			nextEffect = fiber.return;
		}
	}
	function commitLayoutEffectOnFiber(finishedRoot, current, finishedWork) {
		var flags = finishedWork.flags;
		switch (finishedWork.tag) {
			case 0:
			case 11:
			case 15:
				recursivelyTraverseLayoutEffects(finishedRoot, finishedWork);
				flags & 4 && commitHookEffectListMount(5, finishedWork);
				break;
			case 1:
				recursivelyTraverseLayoutEffects(finishedRoot, finishedWork);
				if (flags & 4) if (finishedRoot = finishedWork.stateNode, null === current) try {
					finishedRoot.componentDidMount();
				} catch (error) {
					captureCommitPhaseError(finishedWork, finishedWork.return, error);
				}
				else {
					var prevProps = resolveClassComponentProps(finishedWork.type, current.memoizedProps);
					current = current.memoizedState;
					try {
						finishedRoot.componentDidUpdate(prevProps, current, finishedRoot.__reactInternalSnapshotBeforeUpdate);
					} catch (error$146) {
						captureCommitPhaseError(finishedWork, finishedWork.return, error$146);
					}
				}
				flags & 64 && commitClassCallbacks(finishedWork);
				flags & 512 && safelyAttachRef(finishedWork, finishedWork.return);
				break;
			case 3:
				recursivelyTraverseLayoutEffects(finishedRoot, finishedWork);
				if (flags & 64 && (finishedRoot = finishedWork.updateQueue, null !== finishedRoot)) {
					current = null;
					if (null !== finishedWork.child) switch (finishedWork.child.tag) {
						case 27:
						case 5:
							current = finishedWork.child.stateNode;
							break;
						case 1: current = finishedWork.child.stateNode;
					}
					try {
						commitCallbacks(finishedRoot, current);
					} catch (error) {
						captureCommitPhaseError(finishedWork, finishedWork.return, error);
					}
				}
				break;
			case 27: null === current && flags & 4 && commitHostSingletonAcquisition(finishedWork);
			case 26:
			case 5:
				recursivelyTraverseLayoutEffects(finishedRoot, finishedWork);
				null === current && flags & 4 && commitHostMount(finishedWork);
				flags & 512 && safelyAttachRef(finishedWork, finishedWork.return);
				break;
			case 12:
				recursivelyTraverseLayoutEffects(finishedRoot, finishedWork);
				break;
			case 31:
				recursivelyTraverseLayoutEffects(finishedRoot, finishedWork);
				flags & 4 && commitActivityHydrationCallbacks(finishedRoot, finishedWork);
				break;
			case 13:
				recursivelyTraverseLayoutEffects(finishedRoot, finishedWork);
				flags & 4 && commitSuspenseHydrationCallbacks(finishedRoot, finishedWork);
				flags & 64 && (finishedRoot = finishedWork.memoizedState, null !== finishedRoot && (finishedRoot = finishedRoot.dehydrated, null !== finishedRoot && (finishedWork = retryDehydratedSuspenseBoundary.bind(null, finishedWork), registerSuspenseInstanceRetry(finishedRoot, finishedWork))));
				break;
			case 22:
				flags = null !== finishedWork.memoizedState || offscreenSubtreeIsHidden;
				if (!flags) {
					var newOffscreenSubtreeWasHidden = null !== current && null !== current.memoizedState || offscreenSubtreeWasHidden;
					current = offscreenSubtreeIsHidden;
					prevProps = offscreenSubtreeWasHidden;
					offscreenSubtreeIsHidden = flags;
					(offscreenSubtreeWasHidden = newOffscreenSubtreeWasHidden) && !prevProps ? (flags = 2, 0 !== (finishedWork.subtreeFlags & 8772) && (flags |= 1), recursivelyTraverseReappearLayoutEffects(finishedRoot, finishedWork, flags)) : recursivelyTraverseLayoutEffects(finishedRoot, finishedWork);
					offscreenSubtreeIsHidden = current;
					offscreenSubtreeWasHidden = prevProps;
				}
				break;
			case 30:
				recursivelyTraverseLayoutEffects(finishedRoot, finishedWork);
				flags & 512 && safelyAttachRef(finishedWork, finishedWork.return);
				break;
			case 7: flags & 512 && safelyAttachRef(finishedWork, finishedWork.return);
			default: recursivelyTraverseLayoutEffects(finishedRoot, finishedWork);
		}
	}
	function hideOrUnhideAllChildren(parentFiber, isHidden) {
		for (parentFiber = parentFiber.child; null !== parentFiber;) hideOrUnhideAllChildrenOnFiber(parentFiber, isHidden), parentFiber = parentFiber.sibling;
	}
	function hideOrUnhideAllChildrenOnFiber(fiber, isHidden) {
		switch (fiber.tag) {
			case 5:
			case 26:
				try {
					var instance = fiber.stateNode;
					if (isHidden) {
						var style = instance.style;
						"function" === typeof style.setProperty ? style.setProperty("display", "none", "important") : style.display = "none";
					} else {
						var instance$jscomp$0 = fiber.stateNode, styleProp = fiber.memoizedProps.style, display = void 0 !== styleProp && null !== styleProp && styleProp.hasOwnProperty("display") ? styleProp.display : null;
						instance$jscomp$0.style.display = null == display || "boolean" === typeof display ? "" : ("" + display).trim();
					}
				} catch (error) {
					captureCommitPhaseError(fiber, fiber.return, error);
				}
				hideOrUnhideNearestPortals(fiber, isHidden);
				break;
			case 6:
				try {
					fiber.stateNode.nodeValue = isHidden ? "" : fiber.memoizedProps, viewTransitionMutationContext = !0;
				} catch (error) {
					captureCommitPhaseError(fiber, fiber.return, error);
				}
				break;
			case 18:
				try {
					var instance$jscomp$1 = fiber.stateNode;
					isHidden ? hideOrUnhideDehydratedBoundary(instance$jscomp$1, !0) : hideOrUnhideDehydratedBoundary(fiber.stateNode, !1);
				} catch (error) {
					captureCommitPhaseError(fiber, fiber.return, error);
				}
				break;
			case 22:
			case 23:
				null === fiber.memoizedState && hideOrUnhideAllChildren(fiber, isHidden);
				break;
			default: hideOrUnhideAllChildren(fiber, isHidden);
		}
	}
	function hideOrUnhideNearestPortals(parentFiber, isHidden$jscomp$0) {
		if (parentFiber.subtreeFlags & 67108864) for (parentFiber = parentFiber.child; null !== parentFiber;) {
			a: {
				var fiber = parentFiber, isHidden = isHidden$jscomp$0;
				switch (fiber.tag) {
					case 4:
						hideOrUnhideAllChildrenOnFiber(fiber, isHidden);
						break a;
					case 22:
						null === fiber.memoizedState && hideOrUnhideNearestPortals(fiber, isHidden);
						break a;
					default: hideOrUnhideNearestPortals(fiber, isHidden);
				}
			}
			parentFiber = parentFiber.sibling;
		}
	}
	function detachFiberAfterEffects(fiber) {
		var alternate = fiber.alternate;
		null !== alternate && (fiber.alternate = null, detachFiberAfterEffects(alternate));
		fiber.child = null;
		fiber.deletions = null;
		fiber.sibling = null;
		5 === fiber.tag && (alternate = fiber.stateNode, null !== alternate && detachDeletedInstance(alternate));
		fiber.stateNode = null;
		fiber.return = null;
		fiber.dependencies = null;
		fiber.memoizedProps = null;
		fiber.memoizedState = null;
		fiber.pendingProps = null;
		fiber.stateNode = null;
		fiber.updateQueue = null;
	}
	var hostParent = null;
	var hostParentIsContainer = !1;
	function recursivelyTraverseDeletionEffects(finishedRoot, nearestMountedAncestor, parent) {
		for (parent = parent.child; null !== parent;) commitDeletionEffectsOnFiber(finishedRoot, nearestMountedAncestor, parent), parent = parent.sibling;
	}
	function commitDeletionEffectsOnFiber(finishedRoot, nearestMountedAncestor, deletedFiber) {
		if (injectedHook && "function" === typeof injectedHook.onCommitFiberUnmount) try {
			injectedHook.onCommitFiberUnmount(rendererID, deletedFiber);
		} catch (err) {}
		switch (deletedFiber.tag) {
			case 26:
				offscreenSubtreeWasHidden || safelyDetachRef(deletedFiber, nearestMountedAncestor);
				recursivelyTraverseDeletionEffects(finishedRoot, nearestMountedAncestor, deletedFiber);
				deletedFiber.memoizedState ? deletedFiber.memoizedState.count-- : deletedFiber.stateNode && !offscreenSubtreeWasHidden && (deletedFiber = deletedFiber.stateNode, deletedFiber.parentNode.removeChild(deletedFiber));
				break;
			case 27:
				offscreenSubtreeWasHidden || safelyDetachRef(deletedFiber, nearestMountedAncestor);
				commitFragmentInstanceDeletionEffects(deletedFiber);
				var prevHostParent = hostParent, prevHostParentIsContainer = hostParentIsContainer;
				isSingletonScope(deletedFiber.type) && (hostParent = deletedFiber.stateNode, hostParentIsContainer = !1);
				recursivelyTraverseDeletionEffects(finishedRoot, nearestMountedAncestor, deletedFiber);
				releaseSingletonInstance(deletedFiber.stateNode, deletedFiber.type, deletedFiber.memoizedProps);
				hostParent = prevHostParent;
				hostParentIsContainer = prevHostParentIsContainer;
				break;
			case 5: offscreenSubtreeWasHidden || safelyDetachRef(deletedFiber, nearestMountedAncestor), commitFragmentInstanceDeletionEffects(deletedFiber);
			case 6:
				6 === deletedFiber.tag && commitFragmentInstanceDeletionEffects(deletedFiber);
				prevHostParent = hostParent;
				prevHostParentIsContainer = hostParentIsContainer;
				hostParent = null;
				recursivelyTraverseDeletionEffects(finishedRoot, nearestMountedAncestor, deletedFiber);
				hostParent = prevHostParent;
				hostParentIsContainer = prevHostParentIsContainer;
				if (null !== hostParent) if (hostParentIsContainer) try {
					(9 === hostParent.nodeType ? hostParent.body : "HTML" === hostParent.nodeName ? hostParent.ownerDocument.body : hostParent).removeChild(deletedFiber.stateNode), viewTransitionMutationContext = !0;
				} catch (error) {
					captureCommitPhaseError(deletedFiber, nearestMountedAncestor, error);
				}
				else try {
					hostParent.removeChild(deletedFiber.stateNode), viewTransitionMutationContext = !0;
				} catch (error) {
					captureCommitPhaseError(deletedFiber, nearestMountedAncestor, error);
				}
				break;
			case 18:
				null !== hostParent && (hostParentIsContainer ? (finishedRoot = hostParent, clearHydrationBoundary(9 === finishedRoot.nodeType ? finishedRoot.body : "HTML" === finishedRoot.nodeName ? finishedRoot.ownerDocument.body : finishedRoot, deletedFiber.stateNode), retryIfBlockedOn(finishedRoot)) : clearHydrationBoundary(hostParent, deletedFiber.stateNode));
				break;
			case 4:
				prevHostParent = hostParent;
				prevHostParentIsContainer = hostParentIsContainer;
				hostParent = deletedFiber.stateNode.containerInfo;
				hostParentIsContainer = !0;
				recursivelyTraverseDeletionEffects(finishedRoot, nearestMountedAncestor, deletedFiber);
				hostParent = prevHostParent;
				hostParentIsContainer = prevHostParentIsContainer;
				break;
			case 0:
			case 11:
			case 14:
			case 15:
				commitHookEffectListUnmount(2, deletedFiber, nearestMountedAncestor);
				offscreenSubtreeWasHidden || commitHookEffectListUnmount(4, deletedFiber, nearestMountedAncestor);
				recursivelyTraverseDeletionEffects(finishedRoot, nearestMountedAncestor, deletedFiber);
				break;
			case 1:
				offscreenSubtreeWasHidden || (safelyDetachRef(deletedFiber, nearestMountedAncestor), prevHostParent = deletedFiber.stateNode, "function" === typeof prevHostParent.componentWillUnmount && safelyCallComponentWillUnmount(deletedFiber, nearestMountedAncestor, prevHostParent));
				recursivelyTraverseDeletionEffects(finishedRoot, nearestMountedAncestor, deletedFiber);
				break;
			case 21:
				recursivelyTraverseDeletionEffects(finishedRoot, nearestMountedAncestor, deletedFiber);
				break;
			case 22:
				offscreenSubtreeWasHidden = (prevHostParent = offscreenSubtreeWasHidden) || null !== deletedFiber.memoizedState;
				recursivelyTraverseDeletionEffects(finishedRoot, nearestMountedAncestor, deletedFiber);
				offscreenSubtreeWasHidden = prevHostParent;
				break;
			case 30:
				safelyDetachRef(deletedFiber, nearestMountedAncestor);
				recursivelyTraverseDeletionEffects(finishedRoot, nearestMountedAncestor, deletedFiber);
				break;
			case 7:
				offscreenSubtreeWasHidden || safelyDetachRef(deletedFiber, nearestMountedAncestor);
				recursivelyTraverseDeletionEffects(finishedRoot, nearestMountedAncestor, deletedFiber);
				break;
			default: recursivelyTraverseDeletionEffects(finishedRoot, nearestMountedAncestor, deletedFiber);
		}
	}
	function commitActivityHydrationCallbacks(finishedRoot, finishedWork) {
		if (null === finishedWork.memoizedState && (finishedRoot = finishedWork.alternate, null !== finishedRoot && (finishedRoot = finishedRoot.memoizedState, null !== finishedRoot))) {
			finishedRoot = finishedRoot.dehydrated;
			try {
				retryIfBlockedOn(finishedRoot);
			} catch (error) {
				captureCommitPhaseError(finishedWork, finishedWork.return, error);
			}
		}
	}
	function commitSuspenseHydrationCallbacks(finishedRoot, finishedWork) {
		if (null === finishedWork.memoizedState && (finishedRoot = finishedWork.alternate, null !== finishedRoot && (finishedRoot = finishedRoot.memoizedState, null !== finishedRoot && (finishedRoot = finishedRoot.dehydrated, null !== finishedRoot)))) try {
			retryIfBlockedOn(finishedRoot);
		} catch (error) {
			captureCommitPhaseError(finishedWork, finishedWork.return, error);
		}
	}
	function getRetryCache(finishedWork) {
		switch (finishedWork.tag) {
			case 31:
			case 13:
			case 19:
				var retryCache = finishedWork.stateNode;
				null === retryCache && (retryCache = finishedWork.stateNode = new PossiblyWeakSet());
				return retryCache;
			case 22: return finishedWork = finishedWork.stateNode, retryCache = finishedWork._retryCache, null === retryCache && (retryCache = finishedWork._retryCache = new PossiblyWeakSet()), retryCache;
			default: throw Error(formatProdErrorMessage(435, finishedWork.tag));
		}
	}
	function attachSuspenseRetryListeners(finishedWork, wakeables) {
		var retryCache = getRetryCache(finishedWork);
		wakeables.forEach(function(wakeable) {
			if (!retryCache.has(wakeable)) {
				retryCache.add(wakeable);
				var retry = resolveRetryWakeable.bind(null, finishedWork, wakeable);
				wakeable.then(retry, retry);
			}
		});
	}
	function recursivelyTraverseMutationEffects(root$jscomp$0, parentFiber, lanes) {
		var deletions = parentFiber.deletions;
		if (null !== deletions) for (var i = 0; i < deletions.length; i++) {
			var childToDelete = deletions[i], root = root$jscomp$0, returnFiber = parentFiber, parent = returnFiber;
			a: for (; null !== parent;) {
				switch (parent.tag) {
					case 27:
						if (isSingletonScope(parent.type)) {
							hostParent = parent.stateNode;
							hostParentIsContainer = !1;
							break a;
						}
						break;
					case 5:
						hostParent = parent.stateNode;
						hostParentIsContainer = !1;
						break a;
					case 3:
					case 4:
						hostParent = parent.stateNode.containerInfo;
						hostParentIsContainer = !0;
						break a;
				}
				parent = parent.return;
			}
			if (null === hostParent) throw Error(formatProdErrorMessage(160));
			commitDeletionEffectsOnFiber(root, returnFiber, childToDelete);
			hostParent = null;
			hostParentIsContainer = !1;
			root = childToDelete.alternate;
			null !== root && (root.return = null);
			childToDelete.return = null;
		}
		if (parentFiber.subtreeFlags & 13886) for (parentFiber = parentFiber.child; null !== parentFiber;) commitMutationEffectsOnFiber(parentFiber, root$jscomp$0, lanes), parentFiber = parentFiber.sibling;
	}
	var currentHoistableRoot = null;
	function commitMutationEffectsOnFiber(finishedWork, root, lanes) {
		var current = finishedWork.alternate, flags = finishedWork.flags;
		switch (finishedWork.tag) {
			case 0:
			case 11:
			case 14:
			case 15:
				if (flags & 4 && (current = finishedWork.updateQueue, current = null !== current ? current.events : null, null !== current)) for (var ii = 0; ii < current.length; ii++) {
					var _eventPayloads$ii2 = current[ii];
					_eventPayloads$ii2.ref.impl = _eventPayloads$ii2.nextImpl;
				}
				recursivelyTraverseMutationEffects(root, finishedWork, lanes);
				commitReconciliationEffects(finishedWork);
				flags & 4 && (commitHookEffectListUnmount(3, finishedWork, finishedWork.return), commitHookEffectListMount(3, finishedWork), commitHookEffectListUnmount(5, finishedWork, finishedWork.return));
				break;
			case 1:
				recursivelyTraverseMutationEffects(root, finishedWork, lanes);
				commitReconciliationEffects(finishedWork);
				flags & 512 && (offscreenSubtreeWasHidden || null === current || safelyDetachRef(current, current.return));
				flags & 64 && offscreenSubtreeIsHidden && (finishedWork = finishedWork.updateQueue, null !== finishedWork && (root = finishedWork.callbacks, null !== root && (lanes = finishedWork.shared.hiddenCallbacks, finishedWork.shared.hiddenCallbacks = null === lanes ? root : lanes.concat(root))));
				break;
			case 26:
				ii = currentHoistableRoot;
				recursivelyTraverseMutationEffects(root, finishedWork, lanes);
				commitReconciliationEffects(finishedWork);
				flags & 512 && (offscreenSubtreeWasHidden || null === current || safelyDetachRef(current, current.return));
				if (flags & 4) if (flags = null !== current ? current.memoizedState : null, lanes = finishedWork.memoizedState, null === current) if (null === lanes) if (null === finishedWork.stateNode) if (offscreenSubtreeIsHidden) finishedWork.stateNode = createHoistableInstance(finishedWork.type, finishedWork.memoizedProps, root.containerInfo, finishedWork);
				else {
					a: {
						root = finishedWork.type;
						lanes = finishedWork.memoizedProps;
						flags = ii.ownerDocument || ii;
						b: switch (root) {
							case "title":
								current = flags.getElementsByTagName("title")[0];
								if (!current || current[internalHoistableMarker] || current[internalInstanceKey] || "http://www.w3.org/2000/svg" === current.namespaceURI || current.hasAttribute("itemprop")) current = flags.createElement(root), flags.head.insertBefore(current, flags.querySelector("head > title"));
								setInitialProperties(current, root, lanes);
								current[internalInstanceKey] = finishedWork;
								markNodeAsHoistable(current);
								root = current;
								break a;
							case "link":
								if (ii = getHydratableHoistableCache("link", "href", flags).get(root + (lanes.href || ""))) {
									for (_eventPayloads$ii2 = 0; _eventPayloads$ii2 < ii.length; _eventPayloads$ii2++) if (current = ii[_eventPayloads$ii2], current.getAttribute("href") === (null == lanes.href || "" === lanes.href ? null : lanes.href) && current.getAttribute("rel") === (null == lanes.rel ? null : lanes.rel) && current.getAttribute("title") === (null == lanes.title ? null : lanes.title) && current.getAttribute("crossorigin") === (null == lanes.crossOrigin ? null : lanes.crossOrigin)) {
										ii.splice(_eventPayloads$ii2, 1);
										break b;
									}
								}
								current = flags.createElement(root);
								setInitialProperties(current, root, lanes);
								flags.head.appendChild(current);
								break;
							case "meta":
								if (ii = getHydratableHoistableCache("meta", "content", flags).get(root + (lanes.content || ""))) {
									for (_eventPayloads$ii2 = 0; _eventPayloads$ii2 < ii.length; _eventPayloads$ii2++) if (current = ii[_eventPayloads$ii2], current.getAttribute("content") === (null == lanes.content ? null : "" + lanes.content) && current.getAttribute("name") === (null == lanes.name ? null : lanes.name) && current.getAttribute("property") === (null == lanes.property ? null : lanes.property) && current.getAttribute("http-equiv") === (null == lanes.httpEquiv ? null : lanes.httpEquiv) && current.getAttribute("charset") === (null == lanes.charSet ? null : lanes.charSet)) {
										ii.splice(_eventPayloads$ii2, 1);
										break b;
									}
								}
								current = flags.createElement(root);
								setInitialProperties(current, root, lanes);
								flags.head.appendChild(current);
								break;
							default: throw Error(formatProdErrorMessage(468, root));
						}
						current[internalInstanceKey] = finishedWork;
						markNodeAsHoistable(current);
						root = current;
					}
					finishedWork.stateNode = root;
				}
				else offscreenSubtreeIsHidden || mountHoistable(ii, finishedWork.type, finishedWork.stateNode);
				else finishedWork.stateNode = acquireResource(ii, lanes, finishedWork.memoizedProps);
				else flags !== lanes ? (null === flags ? (root = current.stateNode, null === root || offscreenSubtreeWasHidden || root.parentNode.removeChild(root)) : flags.count--, null === lanes ? offscreenSubtreeIsHidden || mountHoistable(ii, finishedWork.type, finishedWork.stateNode) : acquireResource(ii, lanes, finishedWork.memoizedProps)) : null === lanes && null !== finishedWork.stateNode && commitHostUpdate(finishedWork, finishedWork.memoizedProps, current.memoizedProps);
				break;
			case 27:
				recursivelyTraverseMutationEffects(root, finishedWork, lanes);
				commitReconciliationEffects(finishedWork);
				flags & 512 && (offscreenSubtreeWasHidden || null === current || safelyDetachRef(current, current.return));
				null !== current && flags & 4 && commitHostUpdate(finishedWork, finishedWork.memoizedProps, current.memoizedProps);
				break;
			case 5:
				ii = offscreenDirectParentIsHidden;
				offscreenDirectParentIsHidden = !1;
				recursivelyTraverseMutationEffects(root, finishedWork, lanes);
				offscreenDirectParentIsHidden = ii;
				commitReconciliationEffects(finishedWork);
				flags & 512 && (offscreenSubtreeWasHidden || null === current || safelyDetachRef(current, current.return));
				if (finishedWork.flags & 32) {
					root = finishedWork.stateNode;
					try {
						setTextContent(root, ""), viewTransitionMutationContext = !0;
					} catch (error) {
						captureCommitPhaseError(finishedWork, finishedWork.return, error);
					}
				}
				flags & 4 && null != finishedWork.stateNode && (root = finishedWork.memoizedProps, commitHostUpdate(finishedWork, root, null !== current ? current.memoizedProps : root));
				flags & 1024 && (needsFormReset = !0);
				break;
			case 6:
				recursivelyTraverseMutationEffects(root, finishedWork, lanes);
				commitReconciliationEffects(finishedWork);
				if (flags & 4) {
					if (null === finishedWork.stateNode) throw Error(formatProdErrorMessage(162));
					root = finishedWork.memoizedProps;
					lanes = finishedWork.stateNode;
					try {
						lanes.nodeValue = root, viewTransitionMutationContext = !0;
					} catch (error) {
						captureCommitPhaseError(finishedWork, finishedWork.return, error);
					}
				}
				break;
			case 3:
				viewTransitionMutationContext = !1;
				tagCaches = null;
				ii = currentHoistableRoot;
				currentHoistableRoot = getHoistableRoot(root.containerInfo);
				recursivelyTraverseMutationEffects(root, finishedWork, lanes);
				currentHoistableRoot = ii;
				commitReconciliationEffects(finishedWork);
				if (flags & 4 && null !== current && current.memoizedState.isDehydrated) try {
					retryIfBlockedOn(root.containerInfo);
				} catch (error) {
					captureCommitPhaseError(finishedWork, finishedWork.return, error);
				}
				needsFormReset && (needsFormReset = !1, recursivelyResetForms(finishedWork));
				viewTransitionMutationContext = !1;
				break;
			case 4:
				flags = offscreenDirectParentIsHidden;
				offscreenDirectParentIsHidden = offscreenSubtreeIsHidden;
				current = pushMutationContext();
				ii = currentHoistableRoot;
				currentHoistableRoot = getHoistableRoot(finishedWork.stateNode.containerInfo);
				recursivelyTraverseMutationEffects(root, finishedWork, lanes);
				commitReconciliationEffects(finishedWork);
				currentHoistableRoot = ii;
				viewTransitionMutationContext && inUpdateViewTransition && (rootViewTransitionAffected = !0);
				viewTransitionMutationContext = current;
				offscreenDirectParentIsHidden = flags;
				break;
			case 12:
				recursivelyTraverseMutationEffects(root, finishedWork, lanes);
				commitReconciliationEffects(finishedWork);
				break;
			case 31:
				recursivelyTraverseMutationEffects(root, finishedWork, lanes);
				commitReconciliationEffects(finishedWork);
				flags & 4 && (root = finishedWork.updateQueue, null !== root && (finishedWork.updateQueue = null, attachSuspenseRetryListeners(finishedWork, root)));
				break;
			case 13:
				recursivelyTraverseMutationEffects(root, finishedWork, lanes);
				commitReconciliationEffects(finishedWork);
				finishedWork.child.flags & 8192 && null !== finishedWork.memoizedState !== (null !== current && null !== current.memoizedState) && (globalMostRecentFallbackTime = now());
				flags & 4 && (root = finishedWork.updateQueue, null !== root && (finishedWork.updateQueue = null, attachSuspenseRetryListeners(finishedWork, root)));
				break;
			case 22:
				ii = null !== finishedWork.memoizedState;
				_eventPayloads$ii2 = null !== current && null !== current.memoizedState;
				var prevOffscreenSubtreeIsHidden = offscreenSubtreeIsHidden, prevOffscreenSubtreeWasHidden = offscreenSubtreeWasHidden, prevOffscreenDirectParentIsHidden$166 = offscreenDirectParentIsHidden;
				offscreenSubtreeIsHidden = prevOffscreenSubtreeIsHidden || ii;
				offscreenDirectParentIsHidden = prevOffscreenDirectParentIsHidden$166 || ii;
				offscreenSubtreeWasHidden = prevOffscreenSubtreeWasHidden || _eventPayloads$ii2;
				recursivelyTraverseMutationEffects(root, finishedWork, lanes);
				offscreenSubtreeWasHidden = prevOffscreenSubtreeWasHidden;
				offscreenDirectParentIsHidden = prevOffscreenDirectParentIsHidden$166;
				offscreenSubtreeIsHidden = prevOffscreenSubtreeIsHidden;
				commitReconciliationEffects(finishedWork);
				flags & 8192 && (root = finishedWork.stateNode, root._visibility = ii ? root._visibility & -2 : root._visibility | 1, !ii || null === current || _eventPayloads$ii2 || offscreenSubtreeIsHidden || offscreenSubtreeWasHidden || (root = _eventPayloads$ii2 || offscreenSubtreeWasHidden, lanes = offscreenSubtreeIsHidden, current = offscreenSubtreeWasHidden, offscreenSubtreeIsHidden = ii || offscreenSubtreeIsHidden, offscreenSubtreeWasHidden = root, recursivelyTraverseDisappearLayoutEffects(finishedWork, 2), offscreenSubtreeIsHidden = lanes, offscreenSubtreeWasHidden = current), !ii && offscreenDirectParentIsHidden || hideOrUnhideAllChildren(finishedWork, ii));
				flags & 4 && (root = finishedWork.updateQueue, null !== root && (lanes = root.retryQueue, null !== lanes && (root.retryQueue = null, attachSuspenseRetryListeners(finishedWork, lanes))));
				break;
			case 19:
				recursivelyTraverseMutationEffects(root, finishedWork, lanes);
				commitReconciliationEffects(finishedWork);
				flags & 4 && (root = finishedWork.updateQueue, null !== root && (finishedWork.updateQueue = null, attachSuspenseRetryListeners(finishedWork, root)));
				break;
			case 30:
				flags & 512 && (offscreenSubtreeWasHidden || null === current || safelyDetachRef(current, current.return));
				flags = pushMutationContext();
				ii = inUpdateViewTransition;
				_eventPayloads$ii2 = (lanes & 335544064) === lanes;
				prevOffscreenSubtreeIsHidden = finishedWork.memoizedProps;
				inUpdateViewTransition = _eventPayloads$ii2 && "none" !== getViewTransitionClassName(prevOffscreenSubtreeIsHidden.default, prevOffscreenSubtreeIsHidden.update);
				recursivelyTraverseMutationEffects(root, finishedWork, lanes);
				commitReconciliationEffects(finishedWork);
				_eventPayloads$ii2 && null !== current && viewTransitionMutationContext && (finishedWork.flags |= 4);
				inUpdateViewTransition = ii;
				viewTransitionMutationContext = flags;
				break;
			case 21: break;
			case 7: flags & 512 && (offscreenSubtreeWasHidden || null === current || safelyDetachRef(current, current.return)), current && null !== current.stateNode && (current.stateNode._fragmentFiber = finishedWork);
			default: recursivelyTraverseMutationEffects(root, finishedWork, lanes), commitReconciliationEffects(finishedWork);
		}
	}
	function commitReconciliationEffects(finishedWork) {
		var flags = finishedWork.flags;
		if (flags & 2) {
			try {
				for (var hostParentFiber, parentFiber = finishedWork.return; null !== parentFiber;) {
					if (isHostParent(parentFiber)) {
						hostParentFiber = parentFiber;
						break;
					}
					parentFiber = parentFiber.return;
				}
				parentFiber = null;
				for (var parent = finishedWork.return; null !== parent;) {
					if (isFragmentInstanceParent(parent)) {
						var fragmentInstance = parent.stateNode;
						null === parentFiber ? parentFiber = [fragmentInstance] : parentFiber.push(fragmentInstance);
					}
					if (isFragmentInstanceHostBoundary(parent)) break;
					parent = parent.return;
				}
				var JSCompiler_inline_result = parentFiber;
				if (null == hostParentFiber) throw Error(formatProdErrorMessage(160));
				switch (hostParentFiber.tag) {
					case 27:
						var parent$jscomp$0 = hostParentFiber.stateNode;
						insertOrAppendPlacementNode(finishedWork, getHostSibling(finishedWork), parent$jscomp$0, JSCompiler_inline_result);
						break;
					case 5:
						var parent$149 = hostParentFiber.stateNode;
						hostParentFiber.flags & 32 && (setTextContent(parent$149, ""), hostParentFiber.flags &= -33);
						insertOrAppendPlacementNode(finishedWork, getHostSibling(finishedWork), parent$149, JSCompiler_inline_result);
						break;
					case 3:
					case 4:
						var parent$151 = hostParentFiber.stateNode.containerInfo;
						insertOrAppendPlacementNodeIntoContainer(finishedWork, getHostSibling(finishedWork), parent$151, JSCompiler_inline_result);
						break;
					default: throw Error(formatProdErrorMessage(161));
				}
			} catch (error) {
				captureCommitPhaseError(finishedWork, finishedWork.return, error);
			}
			finishedWork.flags &= -3;
		}
		flags & 4096 && (finishedWork.flags &= -4097);
	}
	function recursivelyResetForms(parentFiber) {
		if (parentFiber.subtreeFlags & 1024) for (parentFiber = parentFiber.child; null !== parentFiber;) {
			var fiber = parentFiber;
			recursivelyResetForms(fiber);
			5 === fiber.tag && fiber.flags & 1024 && (fiber = fiber.stateNode, _enabled = !0, fiber.reset(), _enabled = !1);
			parentFiber = parentFiber.sibling;
		}
	}
	function recursivelyTraverseAfterMutationEffects(root, parentFiber) {
		if (parentFiber.subtreeFlags & 9270) for (parentFiber = parentFiber.child; null !== parentFiber;) commitAfterMutationEffectsOnFiber(parentFiber, root), parentFiber = parentFiber.sibling;
		else measureNestedViewTransitions(parentFiber, !1);
	}
	function commitAfterMutationEffectsOnFiber(finishedWork, root) {
		var current = finishedWork.alternate;
		if (null === current) commitEnterViewTransitions(finishedWork, !1);
		else switch (finishedWork.tag) {
			case 3:
				rootViewTransitionNameCanceled = viewTransitionContextChanged = !1;
				pushViewTransitionCancelableScope();
				recursivelyTraverseAfterMutationEffects(root, finishedWork);
				if (!viewTransitionContextChanged && !rootViewTransitionAffected) {
					finishedWork = viewTransitionCancelableChildren;
					if (null !== finishedWork) for (var i = 0; i < finishedWork.length; i += 3) {
						current = finishedWork[i];
						var oldName = finishedWork[i + 1];
						restoreViewTransitionName(current, finishedWork[i + 2]);
						current = current.ownerDocument.documentElement;
						null !== current && current.animate({
							opacity: [0, 0],
							pointerEvents: ["none", "none"]
						}, {
							duration: 0,
							fill: "forwards",
							pseudoElement: "::view-transition-group(" + oldName + ")"
						});
					}
					finishedWork = root.containerInfo;
					finishedWork = 9 === finishedWork.nodeType ? finishedWork.documentElement : finishedWork.ownerDocument.documentElement;
					null !== finishedWork && "" === finishedWork.style.viewTransitionName && (finishedWork.style.viewTransitionName = "none", finishedWork.animate({
						opacity: [0, 0],
						pointerEvents: ["none", "none"]
					}, {
						duration: 0,
						fill: "forwards",
						pseudoElement: "::view-transition-group(root)"
					}), finishedWork.animate({
						width: [0, 0],
						height: [0, 0]
					}, {
						duration: 0,
						fill: "forwards",
						pseudoElement: "::view-transition"
					}));
					rootViewTransitionNameCanceled = !0;
				}
				viewTransitionCancelableChildren = null;
				break;
			case 5:
				recursivelyTraverseAfterMutationEffects(root, finishedWork);
				break;
			case 4:
				i = viewTransitionContextChanged;
				viewTransitionContextChanged = !1;
				recursivelyTraverseAfterMutationEffects(root, finishedWork);
				viewTransitionContextChanged && (rootViewTransitionAffected = !0);
				viewTransitionContextChanged = i;
				break;
			case 22:
				null === finishedWork.memoizedState && (null !== current.memoizedState ? commitEnterViewTransitions(finishedWork, !1) : recursivelyTraverseAfterMutationEffects(root, finishedWork));
				break;
			case 30:
				i = viewTransitionContextChanged;
				oldName = pushViewTransitionCancelableScope();
				viewTransitionContextChanged = !1;
				recursivelyTraverseAfterMutationEffects(root, finishedWork);
				viewTransitionContextChanged && (finishedWork.flags |= 4);
				var props = finishedWork.memoizedProps, state = finishedWork.stateNode;
				root = getViewTransitionName(props, state);
				state = getViewTransitionName(current.memoizedProps, state);
				var className = getViewTransitionClassName(props.default, props.update);
				"none" === className ? root = !1 : (props = current.memoizedState, current.memoizedState = null, current = finishedWork.child, viewTransitionHostInstanceIdx = 0, root = measureViewTransitionHostInstancesRecursive(finishedWork, current, root, state, className, props, !0), viewTransitionHostInstanceIdx !== (null === props ? 0 : props.length) && (finishedWork.flags |= 32));
				0 !== (finishedWork.flags & 4) && root ? (scheduleViewTransitionEvent(finishedWork, finishedWork.memoizedProps.onUpdate), viewTransitionCancelableChildren = oldName) : null !== oldName && (oldName.push.apply(oldName, viewTransitionCancelableChildren), viewTransitionCancelableChildren = oldName);
				viewTransitionContextChanged = 0 !== (finishedWork.flags & 32) ? !0 : i;
				break;
			default: recursivelyTraverseAfterMutationEffects(root, finishedWork);
		}
	}
	function recursivelyTraverseLayoutEffects(root, parentFiber) {
		if (parentFiber.subtreeFlags & 8772) for (parentFiber = parentFiber.child; null !== parentFiber;) commitLayoutEffectOnFiber(root, parentFiber.alternate, parentFiber), parentFiber = parentFiber.sibling;
	}
	function recursivelyTraverseDisappearLayoutEffects(parentFiber, layoutEffectTraversalFlags$jscomp$0) {
		for (parentFiber = parentFiber.child; null !== parentFiber;) {
			var finishedWork = parentFiber, layoutEffectTraversalFlags = layoutEffectTraversalFlags$jscomp$0;
			switch (finishedWork.tag) {
				case 0:
				case 11:
				case 14:
				case 15:
					commitHookEffectListUnmount(4, finishedWork, finishedWork.return);
					recursivelyTraverseDisappearLayoutEffects(finishedWork, layoutEffectTraversalFlags);
					break;
				case 1:
					safelyDetachRef(finishedWork, finishedWork.return);
					var instance = finishedWork.stateNode;
					"function" === typeof instance.componentWillUnmount && safelyCallComponentWillUnmount(finishedWork, finishedWork.return, instance);
					recursivelyTraverseDisappearLayoutEffects(finishedWork, layoutEffectTraversalFlags);
					break;
				case 27: 0 !== (layoutEffectTraversalFlags & 2) && releaseSingletonInstance(finishedWork.stateNode, finishedWork.type, finishedWork.memoizedProps);
				case 5:
					safelyDetachRef(finishedWork, finishedWork.return);
					5 !== finishedWork.tag && 27 !== finishedWork.tag || commitFragmentInstanceDeletionEffects(finishedWork);
					recursivelyTraverseDisappearLayoutEffects(finishedWork, layoutEffectTraversalFlags);
					break;
				case 6:
					commitFragmentInstanceDeletionEffects(finishedWork);
					break;
				case 26:
					safelyDetachRef(finishedWork, finishedWork.return);
					instance = finishedWork.stateNode;
					null !== finishedWork.memoizedState || null === instance || offscreenSubtreeWasHidden || instance.parentNode.removeChild(instance);
					recursivelyTraverseDisappearLayoutEffects(finishedWork, layoutEffectTraversalFlags);
					break;
				case 22:
					null === finishedWork.memoizedState && recursivelyTraverseDisappearLayoutEffects(finishedWork, layoutEffectTraversalFlags);
					break;
				case 30:
					safelyDetachRef(finishedWork, finishedWork.return);
					recursivelyTraverseDisappearLayoutEffects(finishedWork, layoutEffectTraversalFlags);
					break;
				case 7: safelyDetachRef(finishedWork, finishedWork.return);
				default: recursivelyTraverseDisappearLayoutEffects(finishedWork, layoutEffectTraversalFlags);
			}
			parentFiber = parentFiber.sibling;
		}
	}
	function recursivelyTraverseReappearLayoutEffects(finishedRoot$jscomp$0, parentFiber, layoutEffectTraversalFlags) {
		layoutEffectTraversalFlags = 0 !== (parentFiber.subtreeFlags & 8772) ? layoutEffectTraversalFlags : layoutEffectTraversalFlags & -2;
		for (parentFiber = parentFiber.child; null !== parentFiber;) {
			var current = parentFiber.alternate, finishedRoot = finishedRoot$jscomp$0, finishedWork = parentFiber, flags = finishedWork.flags, includeWorkInProgressEffects = 0 !== (layoutEffectTraversalFlags & 1);
			switch (finishedWork.tag) {
				case 0:
				case 11:
				case 15:
					recursivelyTraverseReappearLayoutEffects(finishedRoot, finishedWork, layoutEffectTraversalFlags);
					commitHookEffectListMount(4, finishedWork);
					break;
				case 1:
					recursivelyTraverseReappearLayoutEffects(finishedRoot, finishedWork, layoutEffectTraversalFlags);
					current = finishedWork;
					finishedRoot = current.stateNode;
					if ("function" === typeof finishedRoot.componentDidMount) try {
						finishedRoot.componentDidMount();
					} catch (error) {
						captureCommitPhaseError(current, current.return, error);
					}
					current = finishedWork;
					finishedRoot = current.updateQueue;
					if (null !== finishedRoot) {
						var instance = current.stateNode;
						try {
							var hiddenCallbacks = finishedRoot.shared.hiddenCallbacks;
							if (null !== hiddenCallbacks) for (finishedRoot.shared.hiddenCallbacks = null, finishedRoot = 0; finishedRoot < hiddenCallbacks.length; finishedRoot++) callCallback(hiddenCallbacks[finishedRoot], instance);
						} catch (error) {
							captureCommitPhaseError(current, current.return, error);
						}
					}
					includeWorkInProgressEffects && flags & 64 && commitClassCallbacks(finishedWork);
					safelyAttachRef(finishedWork, finishedWork.return);
					break;
				case 27: 0 !== (layoutEffectTraversalFlags & 2) && commitHostSingletonAcquisition(finishedWork);
				case 5:
					5 !== finishedWork.tag && 27 !== finishedWork.tag || commitFragmentInstanceInsertionEffects(finishedWork);
					recursivelyTraverseReappearLayoutEffects(finishedRoot, finishedWork, layoutEffectTraversalFlags);
					includeWorkInProgressEffects && null === current && flags & 4 && commitHostMount(finishedWork);
					safelyAttachRef(finishedWork, finishedWork.return);
					break;
				case 6:
					commitFragmentInstanceInsertionEffects(finishedWork);
					break;
				case 26:
					instance = finishedWork.stateNode;
					null !== finishedWork.memoizedState || null === instance || offscreenSubtreeIsHidden || mountHoistable(getHoistableRoot(instance.ownerDocument), finishedWork.type, instance);
					recursivelyTraverseReappearLayoutEffects(finishedRoot, finishedWork, layoutEffectTraversalFlags);
					includeWorkInProgressEffects && null === current && flags & 4 && commitHostMount(finishedWork);
					safelyAttachRef(finishedWork, finishedWork.return);
					break;
				case 12:
					recursivelyTraverseReappearLayoutEffects(finishedRoot, finishedWork, layoutEffectTraversalFlags);
					break;
				case 31:
					recursivelyTraverseReappearLayoutEffects(finishedRoot, finishedWork, layoutEffectTraversalFlags);
					includeWorkInProgressEffects && flags & 4 && commitActivityHydrationCallbacks(finishedRoot, finishedWork);
					break;
				case 13:
					recursivelyTraverseReappearLayoutEffects(finishedRoot, finishedWork, layoutEffectTraversalFlags);
					includeWorkInProgressEffects && flags & 4 && commitSuspenseHydrationCallbacks(finishedRoot, finishedWork);
					break;
				case 22:
					null === finishedWork.memoizedState && recursivelyTraverseReappearLayoutEffects(finishedRoot, finishedWork, layoutEffectTraversalFlags);
					safelyAttachRef(finishedWork, finishedWork.return);
					break;
				case 30:
					recursivelyTraverseReappearLayoutEffects(finishedRoot, finishedWork, layoutEffectTraversalFlags);
					safelyAttachRef(finishedWork, finishedWork.return);
					break;
				case 7: safelyAttachRef(finishedWork, finishedWork.return);
				default: recursivelyTraverseReappearLayoutEffects(finishedRoot, finishedWork, layoutEffectTraversalFlags);
			}
			parentFiber = parentFiber.sibling;
		}
	}
	function commitOffscreenPassiveMountEffects(current, finishedWork) {
		var previousCache = null;
		null !== current && null !== current.memoizedState && null !== current.memoizedState.cachePool && (previousCache = current.memoizedState.cachePool.pool);
		current = null;
		null !== finishedWork.memoizedState && null !== finishedWork.memoizedState.cachePool && (current = finishedWork.memoizedState.cachePool.pool);
		current !== previousCache && (null != current && current.refCount++, null != previousCache && releaseCache(previousCache));
	}
	function commitCachePassiveMountEffect(current, finishedWork) {
		current = null;
		null !== finishedWork.alternate && (current = finishedWork.alternate.memoizedState.cache);
		finishedWork = finishedWork.memoizedState.cache;
		finishedWork !== current && (finishedWork.refCount++, null != current && releaseCache(current));
	}
	function recursivelyTraversePassiveMountEffects(root, parentFiber, committedLanes, committedTransitions) {
		var isViewTransitionEligible = (committedLanes & 335544064) === committedLanes;
		if (parentFiber.subtreeFlags & (isViewTransitionEligible ? 10262 : 10256)) for (parentFiber = parentFiber.child; null !== parentFiber;) commitPassiveMountOnFiber(root, parentFiber, committedLanes, committedTransitions), parentFiber = parentFiber.sibling;
		else isViewTransitionEligible && restoreNestedViewTransitions(parentFiber);
	}
	function commitPassiveMountOnFiber(finishedRoot, finishedWork, committedLanes, committedTransitions) {
		var isViewTransitionEligible = (committedLanes & 335544064) === committedLanes;
		isViewTransitionEligible && null === finishedWork.alternate && null !== finishedWork.return && null !== finishedWork.return.alternate && restoreEnterOrExitViewTransitions(finishedWork);
		var flags = finishedWork.flags;
		switch (finishedWork.tag) {
			case 0:
			case 11:
			case 15:
				recursivelyTraversePassiveMountEffects(finishedRoot, finishedWork, committedLanes, committedTransitions);
				flags & 2048 && commitHookEffectListMount(9, finishedWork);
				break;
			case 1:
				recursivelyTraversePassiveMountEffects(finishedRoot, finishedWork, committedLanes, committedTransitions);
				break;
			case 3:
				recursivelyTraversePassiveMountEffects(finishedRoot, finishedWork, committedLanes, committedTransitions);
				isViewTransitionEligible && rootViewTransitionNameCanceled && (finishedRoot = finishedRoot.containerInfo, finishedRoot = 9 === finishedRoot.nodeType ? finishedRoot.body : "HTML" === finishedRoot.nodeName ? finishedRoot.ownerDocument.body : finishedRoot, "root" === finishedRoot.style.viewTransitionName && (finishedRoot.style.viewTransitionName = ""), finishedRoot = finishedRoot.ownerDocument.documentElement, null !== finishedRoot && "none" === finishedRoot.style.viewTransitionName && (finishedRoot.style.viewTransitionName = ""));
				flags & 2048 && (flags = null, null !== finishedWork.alternate && (flags = finishedWork.alternate.memoizedState.cache), finishedWork = finishedWork.memoizedState.cache, finishedWork !== flags && (finishedWork.refCount++, null != flags && releaseCache(flags)));
				break;
			case 12:
				if (flags & 2048) {
					recursivelyTraversePassiveMountEffects(finishedRoot, finishedWork, committedLanes, committedTransitions);
					flags = finishedWork.stateNode;
					try {
						var _finishedWork$memoize2 = finishedWork.memoizedProps, id = _finishedWork$memoize2.id, onPostCommit = _finishedWork$memoize2.onPostCommit;
						"function" === typeof onPostCommit && onPostCommit(id, null === finishedWork.alternate ? "mount" : "update", flags.passiveEffectDuration, -0);
					} catch (error) {
						captureCommitPhaseError(finishedWork, finishedWork.return, error);
					}
				} else recursivelyTraversePassiveMountEffects(finishedRoot, finishedWork, committedLanes, committedTransitions);
				break;
			case 31:
				recursivelyTraversePassiveMountEffects(finishedRoot, finishedWork, committedLanes, committedTransitions);
				break;
			case 13:
				recursivelyTraversePassiveMountEffects(finishedRoot, finishedWork, committedLanes, committedTransitions);
				break;
			case 23: break;
			case 22:
				_finishedWork$memoize2 = finishedWork.stateNode;
				id = finishedWork.alternate;
				null !== finishedWork.memoizedState ? (isViewTransitionEligible && null !== id && null === id.memoizedState && restoreEnterOrExitViewTransitions(id), _finishedWork$memoize2._visibility & 2 ? recursivelyTraversePassiveMountEffects(finishedRoot, finishedWork, committedLanes, committedTransitions) : recursivelyTraverseAtomicPassiveEffects(finishedRoot, finishedWork)) : (isViewTransitionEligible && null !== id && null !== id.memoizedState && restoreEnterOrExitViewTransitions(finishedWork), _finishedWork$memoize2._visibility & 2 ? recursivelyTraversePassiveMountEffects(finishedRoot, finishedWork, committedLanes, committedTransitions) : (_finishedWork$memoize2._visibility |= 2, recursivelyTraverseReconnectPassiveEffects(finishedRoot, finishedWork, committedLanes, committedTransitions, 0 !== (finishedWork.subtreeFlags & 10256) || !1)));
				flags & 2048 && commitOffscreenPassiveMountEffects(id, finishedWork);
				break;
			case 24:
				recursivelyTraversePassiveMountEffects(finishedRoot, finishedWork, committedLanes, committedTransitions);
				flags & 2048 && commitCachePassiveMountEffect(finishedWork.alternate, finishedWork);
				break;
			case 30:
				isViewTransitionEligible && (flags = finishedWork.alternate, null !== flags && (restoreViewTransitionOnHostInstances(flags.child, !0), restoreViewTransitionOnHostInstances(finishedWork.child, !0)));
				recursivelyTraversePassiveMountEffects(finishedRoot, finishedWork, committedLanes, committedTransitions);
				break;
			default: recursivelyTraversePassiveMountEffects(finishedRoot, finishedWork, committedLanes, committedTransitions);
		}
	}
	function recursivelyTraverseReconnectPassiveEffects(finishedRoot$jscomp$0, parentFiber, committedLanes$jscomp$0, committedTransitions$jscomp$0, includeWorkInProgressEffects) {
		includeWorkInProgressEffects = includeWorkInProgressEffects && (0 !== (parentFiber.subtreeFlags & 10256) || !1);
		for (parentFiber = parentFiber.child; null !== parentFiber;) {
			var finishedRoot = finishedRoot$jscomp$0, finishedWork = parentFiber, committedLanes = committedLanes$jscomp$0, committedTransitions = committedTransitions$jscomp$0, flags = finishedWork.flags;
			switch (finishedWork.tag) {
				case 0:
				case 11:
				case 15:
					recursivelyTraverseReconnectPassiveEffects(finishedRoot, finishedWork, committedLanes, committedTransitions, includeWorkInProgressEffects);
					commitHookEffectListMount(8, finishedWork);
					break;
				case 23: break;
				case 22:
					var instance = finishedWork.stateNode;
					null !== finishedWork.memoizedState ? instance._visibility & 2 ? recursivelyTraverseReconnectPassiveEffects(finishedRoot, finishedWork, committedLanes, committedTransitions, includeWorkInProgressEffects) : recursivelyTraverseAtomicPassiveEffects(finishedRoot, finishedWork) : (instance._visibility |= 2, recursivelyTraverseReconnectPassiveEffects(finishedRoot, finishedWork, committedLanes, committedTransitions, includeWorkInProgressEffects));
					includeWorkInProgressEffects && flags & 2048 && commitOffscreenPassiveMountEffects(finishedWork.alternate, finishedWork);
					break;
				case 24:
					recursivelyTraverseReconnectPassiveEffects(finishedRoot, finishedWork, committedLanes, committedTransitions, includeWorkInProgressEffects);
					includeWorkInProgressEffects && flags & 2048 && commitCachePassiveMountEffect(finishedWork.alternate, finishedWork);
					break;
				default: recursivelyTraverseReconnectPassiveEffects(finishedRoot, finishedWork, committedLanes, committedTransitions, includeWorkInProgressEffects);
			}
			parentFiber = parentFiber.sibling;
		}
	}
	function recursivelyTraverseAtomicPassiveEffects(finishedRoot$jscomp$0, parentFiber) {
		if (parentFiber.subtreeFlags & 10256) for (parentFiber = parentFiber.child; null !== parentFiber;) {
			var finishedRoot = finishedRoot$jscomp$0, finishedWork = parentFiber, flags = finishedWork.flags;
			switch (finishedWork.tag) {
				case 22:
					recursivelyTraverseAtomicPassiveEffects(finishedRoot, finishedWork);
					flags & 2048 && commitOffscreenPassiveMountEffects(finishedWork.alternate, finishedWork);
					break;
				case 24:
					recursivelyTraverseAtomicPassiveEffects(finishedRoot, finishedWork);
					flags & 2048 && commitCachePassiveMountEffect(finishedWork.alternate, finishedWork);
					break;
				default: recursivelyTraverseAtomicPassiveEffects(finishedRoot, finishedWork);
			}
			parentFiber = parentFiber.sibling;
		}
	}
	var suspenseyCommitFlag = 8192;
	function recursivelyAccumulateSuspenseyCommit(parentFiber, committedLanes, suspendedState) {
		if (parentFiber.subtreeFlags & suspenseyCommitFlag) for (parentFiber = parentFiber.child; null !== parentFiber;) accumulateSuspenseyCommitOnFiber(parentFiber, committedLanes, suspendedState), parentFiber = parentFiber.sibling;
	}
	function accumulateSuspenseyCommitOnFiber(fiber, committedLanes, suspendedState) {
		switch (fiber.tag) {
			case 26:
				recursivelyAccumulateSuspenseyCommit(fiber, committedLanes, suspendedState);
				fiber.flags & suspenseyCommitFlag && (null !== fiber.memoizedState ? suspendResource(suspendedState, currentHoistableRoot, fiber.memoizedState, fiber.memoizedProps) : (fiber = fiber.stateNode, (committedLanes & 335544128) === committedLanes && suspendInstance(suspendedState, fiber)));
				break;
			case 5:
				recursivelyAccumulateSuspenseyCommit(fiber, committedLanes, suspendedState);
				fiber.flags & suspenseyCommitFlag && (fiber = fiber.stateNode, (committedLanes & 335544128) === committedLanes && suspendInstance(suspendedState, fiber));
				break;
			case 3:
			case 4:
				var previousHoistableRoot = currentHoistableRoot;
				currentHoistableRoot = getHoistableRoot(fiber.stateNode.containerInfo);
				recursivelyAccumulateSuspenseyCommit(fiber, committedLanes, suspendedState);
				currentHoistableRoot = previousHoistableRoot;
				break;
			case 22:
				null === fiber.memoizedState && (previousHoistableRoot = fiber.alternate, null !== previousHoistableRoot && null !== previousHoistableRoot.memoizedState ? (previousHoistableRoot = suspenseyCommitFlag, suspenseyCommitFlag = 16777216, recursivelyAccumulateSuspenseyCommit(fiber, committedLanes, suspendedState), suspenseyCommitFlag = previousHoistableRoot) : recursivelyAccumulateSuspenseyCommit(fiber, committedLanes, suspendedState));
				break;
			case 30:
				if (0 !== (fiber.flags & suspenseyCommitFlag) && (previousHoistableRoot = fiber.memoizedProps.name, null != previousHoistableRoot && "auto" !== previousHoistableRoot)) {
					var state = fiber.stateNode;
					state.paired = null;
					null === appearingViewTransitions && (appearingViewTransitions = /* @__PURE__ */ new Map());
					appearingViewTransitions.set(previousHoistableRoot, state);
				}
				recursivelyAccumulateSuspenseyCommit(fiber, committedLanes, suspendedState);
				break;
			default: recursivelyAccumulateSuspenseyCommit(fiber, committedLanes, suspendedState);
		}
	}
	function detachAlternateSiblings(parentFiber) {
		var previousFiber = parentFiber.alternate;
		if (null !== previousFiber && (parentFiber = previousFiber.child, null !== parentFiber)) {
			previousFiber.child = null;
			do
				previousFiber = parentFiber.sibling, parentFiber.sibling = null, parentFiber = previousFiber;
			while (null !== parentFiber);
		}
	}
	function recursivelyTraversePassiveUnmountEffects(parentFiber) {
		var deletions = parentFiber.deletions;
		if (0 !== (parentFiber.flags & 16)) {
			if (null !== deletions) for (var i = 0; i < deletions.length; i++) {
				var childToDelete = deletions[i];
				nextEffect = childToDelete;
				commitPassiveUnmountEffectsInsideOfDeletedTree_begin(childToDelete, parentFiber);
			}
			detachAlternateSiblings(parentFiber);
		}
		if (parentFiber.subtreeFlags & 10256) for (parentFiber = parentFiber.child; null !== parentFiber;) commitPassiveUnmountOnFiber(parentFiber), parentFiber = parentFiber.sibling;
	}
	function commitPassiveUnmountOnFiber(finishedWork) {
		switch (finishedWork.tag) {
			case 0:
			case 11:
			case 15:
				recursivelyTraversePassiveUnmountEffects(finishedWork);
				finishedWork.flags & 2048 && commitHookEffectListUnmount(9, finishedWork, finishedWork.return);
				break;
			case 3:
				recursivelyTraversePassiveUnmountEffects(finishedWork);
				break;
			case 12:
				recursivelyTraversePassiveUnmountEffects(finishedWork);
				break;
			case 22:
				var instance = finishedWork.stateNode;
				null !== finishedWork.memoizedState && instance._visibility & 2 && (null === finishedWork.return || 13 !== finishedWork.return.tag) ? (instance._visibility &= -3, recursivelyTraverseDisconnectPassiveEffects(finishedWork)) : recursivelyTraversePassiveUnmountEffects(finishedWork);
				break;
			default: recursivelyTraversePassiveUnmountEffects(finishedWork);
		}
	}
	function recursivelyTraverseDisconnectPassiveEffects(parentFiber) {
		var deletions = parentFiber.deletions;
		if (0 !== (parentFiber.flags & 16)) {
			if (null !== deletions) for (var i = 0; i < deletions.length; i++) {
				var childToDelete = deletions[i];
				nextEffect = childToDelete;
				commitPassiveUnmountEffectsInsideOfDeletedTree_begin(childToDelete, parentFiber);
			}
			detachAlternateSiblings(parentFiber);
		}
		for (parentFiber = parentFiber.child; null !== parentFiber;) {
			deletions = parentFiber;
			switch (deletions.tag) {
				case 0:
				case 11:
				case 15:
					commitHookEffectListUnmount(8, deletions, deletions.return);
					recursivelyTraverseDisconnectPassiveEffects(deletions);
					break;
				case 22:
					i = deletions.stateNode;
					i._visibility & 2 && (i._visibility &= -3, recursivelyTraverseDisconnectPassiveEffects(deletions));
					break;
				default: recursivelyTraverseDisconnectPassiveEffects(deletions);
			}
			parentFiber = parentFiber.sibling;
		}
	}
	function commitPassiveUnmountEffectsInsideOfDeletedTree_begin(deletedSubtreeRoot, nearestMountedAncestor) {
		for (; null !== nextEffect;) {
			var fiber = nextEffect;
			switch (fiber.tag) {
				case 0:
				case 11:
				case 15:
					commitHookEffectListUnmount(8, fiber, nearestMountedAncestor);
					break;
				case 23:
				case 22:
					if (null !== fiber.memoizedState && null !== fiber.memoizedState.cachePool) {
						var cache = fiber.memoizedState.cachePool.pool;
						null != cache && cache.refCount++;
					}
					break;
				case 24: releaseCache(fiber.memoizedState.cache);
			}
			cache = fiber.child;
			if (null !== cache) cache.return = fiber, nextEffect = cache;
			else a: for (fiber = deletedSubtreeRoot; null !== nextEffect;) {
				cache = nextEffect;
				var sibling = cache.sibling, returnFiber = cache.return;
				detachFiberAfterEffects(cache);
				if (cache === fiber) {
					nextEffect = null;
					break a;
				}
				if (null !== sibling) {
					sibling.return = returnFiber;
					nextEffect = sibling;
					break a;
				}
				nextEffect = returnFiber;
			}
		}
	}
	var DefaultAsyncDispatcher = {
		getCacheForType: function(resourceType) {
			var cache = readContext(CacheContext), cacheForType = cache.data.get(resourceType);
			void 0 === cacheForType && (cacheForType = resourceType(), cache.data.set(resourceType, cacheForType));
			return cacheForType;
		},
		cacheSignal: function() {
			return readContext(CacheContext).controller.signal;
		}
	};
	var PossiblyWeakMap = "function" === typeof WeakMap ? WeakMap : Map;
	var executionContext = 0;
	var workInProgressRoot = null;
	var workInProgress = null;
	var workInProgressRootRenderLanes = 0;
	var workInProgressSuspendedReason = 0;
	var workInProgressThrownValue = null;
	var workInProgressRootDidSkipSuspendedSiblings = !1;
	var workInProgressRootIsPrerendering = !1;
	var workInProgressRootDidAttachPingListener = !1;
	var entangledRenderLanes = 0;
	var workInProgressRootExitStatus = 0;
	var workInProgressRootSkippedLanes = 0;
	var workInProgressRootInterleavedUpdatedLanes = 0;
	var workInProgressRootPingedLanes = 0;
	var workInProgressDeferredLane = 0;
	var workInProgressSuspendedRetryLanes = 0;
	var workInProgressRootConcurrentErrors = null;
	var workInProgressRootRecoverableErrors = null;
	var workInProgressRootDidIncludeRecursiveRenderUpdate = !1;
	var globalMostRecentFallbackTime = 0;
	var globalMostRecentTransitionTime = 0;
	var workInProgressRootRenderTargetTime = 1e400;
	var workInProgressTransitions = null;
	var legacyErrorBoundariesThatAlreadyFailed = null;
	var pendingEffectsStatus = 0;
	var pendingEffectsRoot = null;
	var pendingFinishedWork = null;
	var pendingEffectsLanes = 0;
	var pendingEffectsRemainingLanes = 0;
	var pendingPassiveTransitions = null;
	var pendingRecoverableErrors = null;
	var pendingViewTransition = null;
	var pendingViewTransitionEvents = null;
	var pendingTransitionTypes = null;
	var nestedUpdateCount = 0;
	var rootWithNestedUpdates = null;
	function requestUpdateLane() {
		return 0 !== (executionContext & 2) && 0 !== workInProgressRootRenderLanes ? workInProgressRootRenderLanes & -workInProgressRootRenderLanes : null !== ReactSharedInternals.T ? requestTransitionLane() : resolveUpdatePriority();
	}
	function requestDeferredLane() {
		if (0 === workInProgressDeferredLane) if (0 === (workInProgressRootRenderLanes & 536870912) || isHydrating) {
			var lane = nextTransitionDeferredLane;
			nextTransitionDeferredLane <<= 1;
			0 === (nextTransitionDeferredLane & 3932160) && (nextTransitionDeferredLane = 262144);
			workInProgressDeferredLane = lane;
		} else workInProgressDeferredLane = 536870912;
		lane = suspenseHandlerStackCursor.current;
		null !== lane && (lane.flags |= 32);
		return workInProgressDeferredLane;
	}
	function scheduleViewTransitionEvent(fiber, callback) {
		if (null != callback) {
			var state = fiber.stateNode, instance = state.ref;
			null === instance && (instance = state.ref = createViewTransitionInstance(getViewTransitionName(fiber.memoizedProps, state)));
			null === pendingViewTransitionEvents && (pendingViewTransitionEvents = []);
			pendingViewTransitionEvents.push(callback.bind(null, instance));
		}
	}
	function scheduleUpdateOnFiber(root, fiber, lane) {
		if (root === workInProgressRoot && (2 === workInProgressSuspendedReason || 9 === workInProgressSuspendedReason) || null !== root.cancelPendingCommit) prepareFreshStack(root, 0), markRootSuspended(root, workInProgressRootRenderLanes, workInProgressDeferredLane, !1);
		markRootUpdated$1(root, lane);
		if (0 === (executionContext & 2) || root !== workInProgressRoot) root === workInProgressRoot && (0 === (executionContext & 2) && (workInProgressRootInterleavedUpdatedLanes |= lane), 4 === workInProgressRootExitStatus && markRootSuspended(root, workInProgressRootRenderLanes, workInProgressDeferredLane, !1)), ensureRootIsScheduled(root);
	}
	function performWorkOnRoot(root$jscomp$0, lanes, forceSync) {
		if (0 !== (executionContext & 6)) throw Error(formatProdErrorMessage(327));
		var shouldTimeSlice = !forceSync && 0 === (lanes & 127) && 0 === (lanes & root$jscomp$0.expiredLanes) || checkIfRootIsPrerendering(root$jscomp$0, lanes), exitStatus = shouldTimeSlice ? renderRootConcurrent(root$jscomp$0, lanes) : renderRootSync(root$jscomp$0, lanes, !0), renderWasConcurrent = shouldTimeSlice;
		do {
			if (0 === exitStatus) {
				workInProgressRootIsPrerendering && !shouldTimeSlice && markRootSuspended(root$jscomp$0, lanes, 0, !1);
				break;
			} else {
				forceSync = root$jscomp$0.current.alternate;
				if (renderWasConcurrent && !isRenderConsistentWithExternalStores(forceSync)) {
					exitStatus = renderRootSync(root$jscomp$0, lanes, !1);
					renderWasConcurrent = !1;
					continue;
				}
				if (2 === exitStatus) {
					renderWasConcurrent = lanes;
					if (root$jscomp$0.errorRecoveryDisabledLanes & renderWasConcurrent) var JSCompiler_inline_result = 0;
					else JSCompiler_inline_result = root$jscomp$0.pendingLanes & -536870913, JSCompiler_inline_result = 0 !== JSCompiler_inline_result ? JSCompiler_inline_result : JSCompiler_inline_result & 536870912 ? 536870912 : 0;
					if (0 !== JSCompiler_inline_result) {
						lanes = JSCompiler_inline_result;
						a: {
							var root = root$jscomp$0;
							exitStatus = workInProgressRootConcurrentErrors;
							var wasRootDehydrated = root.current.memoizedState.isDehydrated;
							wasRootDehydrated && (prepareFreshStack(root, JSCompiler_inline_result).flags |= 256);
							JSCompiler_inline_result = renderRootSync(root, JSCompiler_inline_result, !1);
							if (2 !== JSCompiler_inline_result && 6 !== JSCompiler_inline_result) {
								if (workInProgressRootDidAttachPingListener && !wasRootDehydrated) {
									root.errorRecoveryDisabledLanes |= renderWasConcurrent;
									workInProgressRootInterleavedUpdatedLanes |= renderWasConcurrent;
									exitStatus = 4;
									break a;
								}
								renderWasConcurrent = workInProgressRootRecoverableErrors;
								workInProgressRootRecoverableErrors = exitStatus;
								null !== renderWasConcurrent && (null === workInProgressRootRecoverableErrors ? workInProgressRootRecoverableErrors = renderWasConcurrent : workInProgressRootRecoverableErrors.push.apply(workInProgressRootRecoverableErrors, renderWasConcurrent));
							}
							exitStatus = JSCompiler_inline_result;
						}
						renderWasConcurrent = !1;
						if (2 !== exitStatus) continue;
					}
				}
				if (1 === exitStatus) {
					prepareFreshStack(root$jscomp$0, 0);
					markRootSuspended(root$jscomp$0, lanes, 0, !0);
					break;
				}
				a: {
					shouldTimeSlice = root$jscomp$0;
					renderWasConcurrent = exitStatus;
					switch (renderWasConcurrent) {
						case 0:
						case 1: throw Error(formatProdErrorMessage(345));
						case 4: if ((lanes & 4194048) !== lanes && (lanes & 62914560) !== lanes) break;
						case 6:
							markRootSuspended(shouldTimeSlice, lanes, workInProgressDeferredLane, !workInProgressRootDidSkipSuspendedSiblings);
							break a;
						case 2:
							workInProgressRootRecoverableErrors = null;
							break;
						case 3:
						case 5: break;
						default: throw Error(formatProdErrorMessage(329));
					}
					if ((lanes & 62914560) === lanes && (exitStatus = globalMostRecentFallbackTime + 300 - now(), 10 < exitStatus)) {
						markRootSuspended(shouldTimeSlice, lanes, workInProgressDeferredLane, !workInProgressRootDidSkipSuspendedSiblings);
						if (0 !== getNextLanes(shouldTimeSlice, 0, !0)) break a;
						pendingEffectsLanes = lanes;
						shouldTimeSlice.timeoutHandle = scheduleTimeout(completeRootWhenReady.bind(null, shouldTimeSlice, forceSync, workInProgressRootRecoverableErrors, workInProgressTransitions, workInProgressRootDidIncludeRecursiveRenderUpdate, lanes, workInProgressDeferredLane, workInProgressRootInterleavedUpdatedLanes, workInProgressSuspendedRetryLanes, workInProgressRootDidSkipSuspendedSiblings, renderWasConcurrent, "Throttled", -0, 0), exitStatus);
						break a;
					}
					completeRootWhenReady(shouldTimeSlice, forceSync, workInProgressRootRecoverableErrors, workInProgressTransitions, workInProgressRootDidIncludeRecursiveRenderUpdate, lanes, workInProgressDeferredLane, workInProgressRootInterleavedUpdatedLanes, workInProgressSuspendedRetryLanes, workInProgressRootDidSkipSuspendedSiblings, renderWasConcurrent, null, -0, 0);
				}
			}
			break;
		} while (1);
		ensureRootIsScheduled(root$jscomp$0);
	}
	function completeRootWhenReady(root, finishedWork, recoverableErrors, transitions, didIncludeRenderPhaseUpdate, lanes, spawnedLane, updatedLanes, suspendedRetryLanes, didSkipSuspendedSiblings, exitStatus, suspendedCommitReason, completedRenderStartTime, completedRenderEndTime) {
		root.timeoutHandle = -1;
		var subtreeFlags = finishedWork.subtreeFlags, isViewTransitionEligible = (lanes & 335544064) === lanes;
		suspendedCommitReason = null;
		if (isViewTransitionEligible || subtreeFlags & 8192 || 16785408 === (subtreeFlags & 16785408)) {
			if (suspendedCommitReason = {
				stylesheets: null,
				count: 0,
				imgCount: 0,
				imgBytes: 0,
				suspenseyImages: [],
				waitingForImages: !0,
				waitingForViewTransition: !1,
				unsuspend: noop$1
			}, appearingViewTransitions = null, accumulateSuspenseyCommitOnFiber(finishedWork, lanes, suspendedCommitReason), isViewTransitionEligible && (subtreeFlags = suspendedCommitReason, isViewTransitionEligible = root.containerInfo, isViewTransitionEligible = (9 === isViewTransitionEligible.nodeType ? isViewTransitionEligible : isViewTransitionEligible.ownerDocument).__reactViewTransition, null != isViewTransitionEligible && (subtreeFlags.count++, subtreeFlags.waitingForViewTransition = !0, subtreeFlags = onUnsuspend.bind(subtreeFlags), isViewTransitionEligible.finished.then(subtreeFlags, subtreeFlags))), subtreeFlags = (lanes & 62914560) === lanes ? globalMostRecentFallbackTime - now() : (lanes & 4194048) === lanes ? globalMostRecentTransitionTime - now() : 0, subtreeFlags = waitForCommitToBeReady(suspendedCommitReason, subtreeFlags), null !== subtreeFlags) {
				pendingEffectsLanes = lanes;
				root.cancelPendingCommit = subtreeFlags(completeRoot.bind(null, root, finishedWork, lanes, recoverableErrors, transitions, didIncludeRenderPhaseUpdate, spawnedLane, updatedLanes, suspendedRetryLanes, didSkipSuspendedSiblings, exitStatus, suspendedCommitReason, null, completedRenderStartTime, completedRenderEndTime));
				markRootSuspended(root, lanes, spawnedLane, !didSkipSuspendedSiblings);
				return;
			}
		}
		completeRoot(root, finishedWork, lanes, recoverableErrors, transitions, didIncludeRenderPhaseUpdate, spawnedLane, updatedLanes, suspendedRetryLanes, didSkipSuspendedSiblings, exitStatus, suspendedCommitReason);
	}
	function isRenderConsistentWithExternalStores(finishedWork) {
		for (var node = finishedWork;;) {
			var tag = node.tag;
			if ((0 === tag || 11 === tag || 15 === tag) && node.flags & 16384 && (tag = node.updateQueue, null !== tag && (tag = tag.stores, null !== tag))) for (var i = 0; i < tag.length; i++) {
				var check = tag[i], getSnapshot = check.getSnapshot;
				check = check.value;
				try {
					if (!objectIs(getSnapshot(), check)) return !1;
				} catch (error) {
					return !1;
				}
			}
			tag = node.child;
			if (node.subtreeFlags & 16384 && null !== tag) tag.return = node, node = tag;
			else {
				if (node === finishedWork) break;
				for (; null === node.sibling;) {
					if (null === node.return || node.return === finishedWork) return !0;
					node = node.return;
				}
				node.sibling.return = node.return;
				node = node.sibling;
			}
		}
		return !0;
	}
	function markRootSuspended(root, suspendedLanes, spawnedLane, didAttemptEntireTree) {
		suspendedLanes = getEntangledLanes(root, suspendedLanes);
		suspendedLanes &= ~workInProgressRootPingedLanes;
		suspendedLanes &= ~workInProgressRootInterleavedUpdatedLanes;
		root.suspendedLanes |= suspendedLanes;
		root.pingedLanes &= ~suspendedLanes;
		didAttemptEntireTree && (root.warmLanes |= suspendedLanes);
		didAttemptEntireTree = root.expirationTimes;
		for (var lanes = suspendedLanes; 0 < lanes;) {
			var index$6 = 31 - clz32(lanes), lane = 1 << index$6;
			didAttemptEntireTree[index$6] = -1;
			lanes &= ~lane;
		}
		0 !== spawnedLane && markSpawnedDeferredLane(root, spawnedLane, suspendedLanes);
	}
	function flushSyncWork$1() {
		return 0 === (executionContext & 6) ? (flushSyncWorkAcrossRoots_impl(0, !1), !1) : !0;
	}
	function resetWorkInProgressStack() {
		if (null !== workInProgress) {
			if (0 === workInProgressSuspendedReason) var interruptedWork = workInProgress.return;
			else interruptedWork = workInProgress, lastContextDependency = currentlyRenderingFiber$1 = null, resetHooksOnUnwind(interruptedWork), thenableState$1 = null, thenableIndexCounter$1 = 0, interruptedWork = workInProgress;
			for (; null !== interruptedWork;) unwindInterruptedWork(interruptedWork.alternate, interruptedWork), interruptedWork = interruptedWork.return;
			workInProgress = null;
		}
	}
	function prepareFreshStack(root, lanes) {
		var timeoutHandle = root.timeoutHandle;
		-1 !== timeoutHandle && (root.timeoutHandle = -1, cancelTimeout(timeoutHandle));
		timeoutHandle = root.cancelPendingCommit;
		null !== timeoutHandle && (root.cancelPendingCommit = null, timeoutHandle());
		pendingEffectsLanes = 0;
		resetWorkInProgressStack();
		workInProgressRoot = root;
		workInProgress = timeoutHandle = createWorkInProgress(root.current, null);
		workInProgressRootRenderLanes = lanes;
		workInProgressSuspendedReason = 0;
		workInProgressThrownValue = null;
		workInProgressRootDidSkipSuspendedSiblings = !1;
		workInProgressRootIsPrerendering = checkIfRootIsPrerendering(root, lanes);
		workInProgressRootDidAttachPingListener = !1;
		workInProgressSuspendedRetryLanes = workInProgressDeferredLane = workInProgressRootPingedLanes = workInProgressRootInterleavedUpdatedLanes = workInProgressRootSkippedLanes = workInProgressRootExitStatus = 0;
		workInProgressRootRecoverableErrors = workInProgressRootConcurrentErrors = null;
		workInProgressRootDidIncludeRecursiveRenderUpdate = !1;
		entangledRenderLanes = getEntangledLanes(root, lanes);
		finishQueueingConcurrentUpdates();
		return timeoutHandle;
	}
	function handleThrow(root, thrownValue) {
		currentlyRenderingFiber = null;
		ReactSharedInternals.H = ContextOnlyDispatcher;
		thrownValue === SuspenseException || thrownValue === SuspenseActionException ? (thrownValue = getSuspendedThenable(), workInProgressSuspendedReason = 3) : thrownValue === SuspenseyCommitException ? (thrownValue = getSuspendedThenable(), workInProgressSuspendedReason = 4) : workInProgressSuspendedReason = thrownValue === SelectiveHydrationException ? 8 : null !== thrownValue && "object" === typeof thrownValue && "function" === typeof thrownValue.then ? 6 : 1;
		workInProgressThrownValue = thrownValue;
		null === workInProgress && (workInProgressRootExitStatus = 1, logUncaughtError(root, createCapturedValueAtFiber(thrownValue, root.current)));
	}
	function shouldRemainOnPreviousScreen() {
		var handler = suspenseHandlerStackCursor.current;
		return null === handler ? !0 : (workInProgressRootRenderLanes & 4194048) === workInProgressRootRenderLanes ? null === shellBoundary ? !0 : !1 : (workInProgressRootRenderLanes & 62914560) === workInProgressRootRenderLanes || 0 !== (workInProgressRootRenderLanes & 536870912) ? handler === shellBoundary : !1;
	}
	function pushDispatcher() {
		var prevDispatcher = ReactSharedInternals.H;
		ReactSharedInternals.H = ContextOnlyDispatcher;
		return null === prevDispatcher ? ContextOnlyDispatcher : prevDispatcher;
	}
	function pushAsyncDispatcher() {
		var prevAsyncDispatcher = ReactSharedInternals.A;
		ReactSharedInternals.A = DefaultAsyncDispatcher;
		return prevAsyncDispatcher;
	}
	function renderDidSuspendDelayIfPossible() {
		workInProgressRootExitStatus = 4;
		workInProgressRootDidSkipSuspendedSiblings || (workInProgressRootRenderLanes & 4194048) !== workInProgressRootRenderLanes && null !== suspenseHandlerStackCursor.current || (workInProgressRootIsPrerendering = !0);
		0 === (workInProgressRootSkippedLanes & 0x7ffffff) && 0 === (workInProgressRootInterleavedUpdatedLanes & 0x7ffffff) || null === workInProgressRoot || markRootSuspended(workInProgressRoot, workInProgressRootRenderLanes, workInProgressDeferredLane, !1);
	}
	function renderRootSync(root, lanes, shouldYieldForPrerendering) {
		var prevExecutionContext = executionContext;
		executionContext |= 2;
		var prevDispatcher = pushDispatcher(), prevAsyncDispatcher = pushAsyncDispatcher();
		if (workInProgressRoot !== root || workInProgressRootRenderLanes !== lanes) workInProgressTransitions = null, prepareFreshStack(root, lanes);
		lanes = !1;
		var exitStatus = workInProgressRootExitStatus;
		a: do
			try {
				if (0 !== workInProgressSuspendedReason && null !== workInProgress) {
					var unitOfWork = workInProgress, thrownValue = workInProgressThrownValue;
					switch (workInProgressSuspendedReason) {
						case 8:
							resetWorkInProgressStack();
							exitStatus = 6;
							break a;
						case 3:
						case 2:
						case 9:
						case 6:
							null === suspenseHandlerStackCursor.current && (lanes = !0);
							var reason = workInProgressSuspendedReason;
							workInProgressSuspendedReason = 0;
							workInProgressThrownValue = null;
							throwAndUnwindWorkLoop(root, unitOfWork, thrownValue, reason);
							if (shouldYieldForPrerendering && workInProgressRootIsPrerendering) {
								exitStatus = 0;
								break a;
							}
							break;
						default: reason = workInProgressSuspendedReason, workInProgressSuspendedReason = 0, workInProgressThrownValue = null, throwAndUnwindWorkLoop(root, unitOfWork, thrownValue, reason);
					}
				}
				workLoopSync();
				exitStatus = workInProgressRootExitStatus;
				break;
			} catch (thrownValue$184) {
				handleThrow(root, thrownValue$184);
			}
		while (1);
		lanes && root.shellSuspendCounter++;
		lastContextDependency = currentlyRenderingFiber$1 = null;
		executionContext = prevExecutionContext;
		ReactSharedInternals.H = prevDispatcher;
		ReactSharedInternals.A = prevAsyncDispatcher;
		null === workInProgress && (workInProgressRoot = null, workInProgressRootRenderLanes = 0, finishQueueingConcurrentUpdates());
		return exitStatus;
	}
	function workLoopSync() {
		for (; null !== workInProgress;) performUnitOfWork(workInProgress);
	}
	function renderRootConcurrent(root, lanes) {
		var prevExecutionContext = executionContext;
		executionContext |= 2;
		var prevDispatcher = pushDispatcher(), prevAsyncDispatcher = pushAsyncDispatcher();
		workInProgressRoot !== root || workInProgressRootRenderLanes !== lanes ? (workInProgressTransitions = null, workInProgressRootRenderTargetTime = now() + 500, prepareFreshStack(root, lanes)) : workInProgressRootIsPrerendering = checkIfRootIsPrerendering(root, lanes);
		a: do
			try {
				if (0 !== workInProgressSuspendedReason && null !== workInProgress) {
					lanes = workInProgress;
					var thrownValue = workInProgressThrownValue;
					b: switch (workInProgressSuspendedReason) {
						case 1:
							workInProgressSuspendedReason = 0;
							workInProgressThrownValue = null;
							throwAndUnwindWorkLoop(root, lanes, thrownValue, 1);
							break;
						case 2:
						case 9:
							if (isThenableResolved(thrownValue)) {
								workInProgressSuspendedReason = 0;
								workInProgressThrownValue = null;
								replaySuspendedUnitOfWork(lanes);
								break;
							}
							lanes = function() {
								2 !== workInProgressSuspendedReason && 9 !== workInProgressSuspendedReason || workInProgressRoot !== root || (workInProgressSuspendedReason = 7);
								ensureRootIsScheduled(root);
							};
							thrownValue.then(lanes, lanes);
							break a;
						case 3:
							workInProgressSuspendedReason = 7;
							break a;
						case 4:
							workInProgressSuspendedReason = 5;
							break a;
						case 7:
							isThenableResolved(thrownValue) ? (workInProgressSuspendedReason = 0, workInProgressThrownValue = null, replaySuspendedUnitOfWork(lanes)) : (workInProgressSuspendedReason = 0, workInProgressThrownValue = null, throwAndUnwindWorkLoop(root, lanes, thrownValue, 7));
							break;
						case 5:
							var resource = null;
							switch (workInProgress.tag) {
								case 26: resource = workInProgress.memoizedState;
								case 5:
								case 27:
									var hostFiber = workInProgress;
									if (resource ? preloadResource(resource) : hostFiber.stateNode.complete) {
										workInProgressSuspendedReason = 0;
										workInProgressThrownValue = null;
										var sibling = hostFiber.sibling;
										if (null !== sibling) workInProgress = sibling;
										else {
											var returnFiber = hostFiber.return;
											null !== returnFiber ? (workInProgress = returnFiber, completeUnitOfWork(returnFiber)) : workInProgress = null;
										}
										break b;
									}
							}
							workInProgressSuspendedReason = 0;
							workInProgressThrownValue = null;
							throwAndUnwindWorkLoop(root, lanes, thrownValue, 5);
							break;
						case 6:
							workInProgressSuspendedReason = 0;
							workInProgressThrownValue = null;
							throwAndUnwindWorkLoop(root, lanes, thrownValue, 6);
							break;
						case 8:
							resetWorkInProgressStack();
							workInProgressRootExitStatus = 6;
							break a;
						default: throw Error(formatProdErrorMessage(462));
					}
				}
				workLoopConcurrentByScheduler();
				break;
			} catch (thrownValue$186) {
				handleThrow(root, thrownValue$186);
			}
		while (1);
		lastContextDependency = currentlyRenderingFiber$1 = null;
		ReactSharedInternals.H = prevDispatcher;
		ReactSharedInternals.A = prevAsyncDispatcher;
		executionContext = prevExecutionContext;
		if (null !== workInProgress) return 0;
		workInProgressRoot = null;
		workInProgressRootRenderLanes = 0;
		finishQueueingConcurrentUpdates();
		return workInProgressRootExitStatus;
	}
	function workLoopConcurrentByScheduler() {
		for (; null !== workInProgress && !shouldYield();) performUnitOfWork(workInProgress);
	}
	function performUnitOfWork(unitOfWork) {
		var next = beginWork(unitOfWork.alternate, unitOfWork, entangledRenderLanes);
		unitOfWork.memoizedProps = unitOfWork.pendingProps;
		null === next ? completeUnitOfWork(unitOfWork) : workInProgress = next;
	}
	function replaySuspendedUnitOfWork(unitOfWork) {
		var next = unitOfWork;
		var current = next.alternate;
		switch (next.tag) {
			case 15:
			case 0:
				next = replayFunctionComponent(current, next, next.pendingProps, next.type, void 0, workInProgressRootRenderLanes);
				break;
			case 11:
				next = replayFunctionComponent(current, next, next.pendingProps, next.type.render, next.ref, workInProgressRootRenderLanes);
				break;
			case 5:
				resetHooksOnUnwind(next);
				var fiber = next;
				fiber === hydrationParentFiber && (isHydrating ? (popToNextHostParent(fiber), 5 === fiber.tag && null != fiber.stateNode && (nextHydratableInstance = fiber.stateNode)) : (popToNextHostParent(fiber), isHydrating = !0));
			default: unwindInterruptedWork(current, next), next = workInProgress = resetWorkInProgress(next, entangledRenderLanes), next = beginWork(current, next, entangledRenderLanes);
		}
		unitOfWork.memoizedProps = unitOfWork.pendingProps;
		null === next ? completeUnitOfWork(unitOfWork) : workInProgress = next;
	}
	function throwAndUnwindWorkLoop(root, unitOfWork, thrownValue, suspendedReason) {
		lastContextDependency = currentlyRenderingFiber$1 = null;
		resetHooksOnUnwind(unitOfWork);
		thenableState$1 = null;
		thenableIndexCounter$1 = 0;
		var returnFiber = unitOfWork.return;
		try {
			if (throwException(root, returnFiber, unitOfWork, thrownValue, workInProgressRootRenderLanes)) {
				workInProgressRootExitStatus = 1;
				logUncaughtError(root, createCapturedValueAtFiber(thrownValue, root.current));
				workInProgress = null;
				return;
			}
		} catch (error) {
			if (null !== returnFiber) throw workInProgress = returnFiber, error;
			workInProgressRootExitStatus = 1;
			logUncaughtError(root, createCapturedValueAtFiber(thrownValue, root.current));
			workInProgress = null;
			return;
		}
		if (unitOfWork.flags & 32768) {
			if (isHydrating || 1 === suspendedReason) root = !0;
			else if (workInProgressRootIsPrerendering || 0 !== (workInProgressRootRenderLanes & 536870912)) root = !1;
			else if (workInProgressRootDidSkipSuspendedSiblings = root = !0, 2 === suspendedReason || 9 === suspendedReason || 3 === suspendedReason || 6 === suspendedReason) suspendedReason = suspenseHandlerStackCursor.current, null !== suspendedReason && 13 === suspendedReason.tag && (suspendedReason.flags |= 16384);
			unwindUnitOfWork(unitOfWork, root);
		} else completeUnitOfWork(unitOfWork);
	}
	function completeUnitOfWork(unitOfWork) {
		var completedWork = unitOfWork;
		do {
			if (0 !== (completedWork.flags & 32768)) {
				unwindUnitOfWork(completedWork, workInProgressRootDidSkipSuspendedSiblings);
				return;
			}
			unitOfWork = completedWork.return;
			var next = completeWork(completedWork.alternate, completedWork, entangledRenderLanes);
			if (null !== next) {
				workInProgress = next;
				return;
			}
			completedWork = completedWork.sibling;
			if (null !== completedWork) {
				workInProgress = completedWork;
				return;
			}
			workInProgress = completedWork = unitOfWork;
		} while (null !== completedWork);
		0 === workInProgressRootExitStatus && (workInProgressRootExitStatus = 5);
	}
	function unwindUnitOfWork(unitOfWork, skipSiblings) {
		do {
			var next = unwindWork(unitOfWork.alternate, unitOfWork);
			if (null !== next) {
				next.flags &= 32767;
				workInProgress = next;
				return;
			}
			next = unitOfWork.return;
			null !== next && (next.flags |= 32768, next.subtreeFlags = 0, next.deletions = null);
			if (!skipSiblings && (unitOfWork = unitOfWork.sibling, null !== unitOfWork)) {
				workInProgress = unitOfWork;
				return;
			}
			workInProgress = unitOfWork = next;
		} while (null !== unitOfWork);
		workInProgressRootExitStatus = 6;
		workInProgress = null;
	}
	function completeRoot(root, finishedWork, lanes, recoverableErrors, transitions, didIncludeRenderPhaseUpdate, spawnedLane, updatedLanes, suspendedRetryLanes, didSkipSuspendedSiblings, exitStatus, suspendedState) {
		root.cancelPendingCommit = null;
		do
			flushPendingEffects();
		while (0 !== pendingEffectsStatus);
		if (0 !== (executionContext & 6)) throw Error(formatProdErrorMessage(327));
		if (null !== finishedWork) {
			if (finishedWork === root.current) throw Error(formatProdErrorMessage(177));
			root === workInProgressRoot && (workInProgress = workInProgressRoot = null, workInProgressRootRenderLanes = 0);
			pendingFinishedWork = finishedWork;
			pendingEffectsRoot = root;
			pendingEffectsLanes = lanes;
			pendingPassiveTransitions = transitions;
			pendingRecoverableErrors = recoverableErrors;
			commitRoot(root, finishedWork, lanes, spawnedLane, updatedLanes, suspendedRetryLanes, suspendedState);
		}
	}
	function commitRoot(root, finishedWork, lanes, spawnedLane, updatedLanes, suspendedRetryLanes, suspendedState) {
		var remainingLanes = finishedWork.lanes | finishedWork.childLanes;
		pendingEffectsRemainingLanes = remainingLanes;
		remainingLanes |= concurrentlyUpdatedLanes;
		markRootFinished(root, lanes, remainingLanes, spawnedLane, updatedLanes, suspendedRetryLanes);
		pendingViewTransitionEvents = null;
		(lanes & 335544064) === lanes ? (pendingTransitionTypes = claimQueuedTransitionTypes(root), spawnedLane = 10262) : (pendingTransitionTypes = null, spawnedLane = 10256);
		0 !== (finishedWork.subtreeFlags & spawnedLane) || 0 !== (finishedWork.flags & spawnedLane) ? (root.callbackNode = null, root.callbackPriority = 0, scheduleCallback$1(NormalPriority$1, function() {
			flushPassiveEffects();
			return null;
		})) : (root.callbackNode = null, root.callbackPriority = 0);
		shouldStartViewTransition = !1;
		spawnedLane = 0 !== (finishedWork.flags & 13878);
		if (0 !== (finishedWork.subtreeFlags & 13878) || spawnedLane) {
			spawnedLane = ReactSharedInternals.T;
			ReactSharedInternals.T = null;
			updatedLanes = ReactDOMSharedInternals.p;
			ReactDOMSharedInternals.p = 2;
			suspendedRetryLanes = executionContext;
			executionContext |= 4;
			try {
				commitBeforeMutationEffects(root, finishedWork, lanes);
			} finally {
				executionContext = suspendedRetryLanes, ReactDOMSharedInternals.p = updatedLanes, ReactSharedInternals.T = spawnedLane;
			}
		}
		pendingEffectsStatus = 1;
		shouldStartViewTransition ? pendingViewTransition = startViewTransition(suspendedState, root.containerInfo, pendingTransitionTypes, flushMutationEffects, flushLayoutEffects, flushAfterMutationEffects, flushSpawnedWork, flushPassiveEffects, reportViewTransitionError, null, null) : (flushMutationEffects(), flushLayoutEffects(), flushSpawnedWork());
	}
	function reportViewTransitionError(error) {
		if (0 !== pendingEffectsStatus) (0, pendingEffectsRoot.onRecoverableError)(error, { componentStack: null });
	}
	function flushAfterMutationEffects() {
		3 === pendingEffectsStatus && (pendingEffectsStatus = 0, commitAfterMutationEffectsOnFiber(pendingFinishedWork, pendingEffectsRoot), pendingEffectsStatus = 4);
	}
	function flushMutationEffects() {
		if (1 === pendingEffectsStatus) {
			pendingEffectsStatus = 0;
			var root = pendingEffectsRoot, finishedWork = pendingFinishedWork, lanes = pendingEffectsLanes, rootMutationHasEffect = 0 !== (finishedWork.flags & 13878);
			if (0 !== (finishedWork.subtreeFlags & 13878) || rootMutationHasEffect) {
				rootMutationHasEffect = ReactSharedInternals.T;
				ReactSharedInternals.T = null;
				var previousPriority = ReactDOMSharedInternals.p;
				ReactDOMSharedInternals.p = 2;
				var prevExecutionContext = executionContext;
				executionContext |= 4;
				try {
					inUpdateViewTransition = rootViewTransitionAffected = !1;
					commitMutationEffectsOnFiber(finishedWork, root, lanes);
					lanes = selectionInformation;
					var curFocusedElem = getActiveElementDeep(root.containerInfo), priorFocusedElem = lanes.focusedElem, priorSelectionRange = lanes.selectionRange;
					if (curFocusedElem !== priorFocusedElem && priorFocusedElem && priorFocusedElem.ownerDocument && containsNode(priorFocusedElem.ownerDocument.documentElement, priorFocusedElem)) {
						if (null !== priorSelectionRange && hasSelectionCapabilities(priorFocusedElem)) {
							var start = priorSelectionRange.start, end = priorSelectionRange.end;
							void 0 === end && (end = start);
							if ("selectionStart" in priorFocusedElem) priorFocusedElem.selectionStart = start, priorFocusedElem.selectionEnd = Math.min(end, priorFocusedElem.value.length);
							else {
								var doc = priorFocusedElem.ownerDocument || document, win = doc && doc.defaultView || window;
								if (win.getSelection) {
									var selection = win.getSelection(), length = priorFocusedElem.textContent.length, start$jscomp$0 = Math.min(priorSelectionRange.start, length), end$jscomp$0 = void 0 === priorSelectionRange.end ? start$jscomp$0 : Math.min(priorSelectionRange.end, length);
									!selection.extend && start$jscomp$0 > end$jscomp$0 && (curFocusedElem = end$jscomp$0, end$jscomp$0 = start$jscomp$0, start$jscomp$0 = curFocusedElem);
									var startMarker = getNodeForCharacterOffset(priorFocusedElem, start$jscomp$0), endMarker = getNodeForCharacterOffset(priorFocusedElem, end$jscomp$0);
									if (startMarker && endMarker && (1 !== selection.rangeCount || selection.anchorNode !== startMarker.node || selection.anchorOffset !== startMarker.offset || selection.focusNode !== endMarker.node || selection.focusOffset !== endMarker.offset)) {
										var range = doc.createRange();
										range.setStart(startMarker.node, startMarker.offset);
										selection.removeAllRanges();
										start$jscomp$0 > end$jscomp$0 ? (selection.addRange(range), selection.extend(endMarker.node, endMarker.offset)) : (range.setEnd(endMarker.node, endMarker.offset), selection.addRange(range));
									}
								}
							}
						}
						doc = [];
						for (selection = priorFocusedElem; selection = selection.parentNode;) 1 === selection.nodeType && doc.push({
							element: selection,
							left: selection.scrollLeft,
							top: selection.scrollTop
						});
						"function" === typeof priorFocusedElem.focus && priorFocusedElem.focus();
						for (priorFocusedElem = 0; priorFocusedElem < doc.length; priorFocusedElem++) {
							var info = doc[priorFocusedElem];
							info.element.scrollLeft = info.left;
							info.element.scrollTop = info.top;
						}
					}
					_enabled = !!eventsEnabled;
					selectionInformation = eventsEnabled = null;
				} finally {
					executionContext = prevExecutionContext, ReactDOMSharedInternals.p = previousPriority, ReactSharedInternals.T = rootMutationHasEffect;
				}
			}
			root.current = finishedWork;
			pendingEffectsStatus = 2;
		}
	}
	function flushLayoutEffects() {
		if (2 === pendingEffectsStatus) {
			pendingEffectsStatus = 0;
			var root = pendingEffectsRoot, finishedWork = pendingFinishedWork, rootHasLayoutEffect = 0 !== (finishedWork.flags & 8772);
			if (0 !== (finishedWork.subtreeFlags & 8772) || rootHasLayoutEffect) {
				rootHasLayoutEffect = ReactSharedInternals.T;
				ReactSharedInternals.T = null;
				var previousPriority = ReactDOMSharedInternals.p;
				ReactDOMSharedInternals.p = 2;
				var prevExecutionContext = executionContext;
				executionContext |= 4;
				try {
					commitLayoutEffectOnFiber(root, finishedWork.alternate, finishedWork);
				} finally {
					executionContext = prevExecutionContext, ReactDOMSharedInternals.p = previousPriority, ReactSharedInternals.T = rootHasLayoutEffect;
				}
			}
			pendingEffectsStatus = 3;
		}
	}
	function flushSpawnedWork() {
		if (4 === pendingEffectsStatus || 3 === pendingEffectsStatus) {
			pendingEffectsStatus = 0;
			var committedViewTransition = pendingViewTransition;
			pendingViewTransition = null;
			requestPaint();
			var root = pendingEffectsRoot, finishedWork = pendingFinishedWork, lanes = pendingEffectsLanes, recoverableErrors = pendingRecoverableErrors, passiveSubtreeMask = (lanes & 335544064) === lanes ? 10262 : 10256;
			0 !== (finishedWork.subtreeFlags & passiveSubtreeMask) || 0 !== (finishedWork.flags & passiveSubtreeMask) ? pendingEffectsStatus = 5 : (pendingEffectsStatus = 0, pendingFinishedWork = pendingEffectsRoot = null, releaseRootPooledCache(root, root.pendingLanes));
			passiveSubtreeMask = root.pendingLanes;
			0 === passiveSubtreeMask && (legacyErrorBoundariesThatAlreadyFailed = null);
			lanesToEventPriority(lanes);
			finishedWork = finishedWork.stateNode;
			if (injectedHook && "function" === typeof injectedHook.onCommitFiberRoot) try {
				injectedHook.onCommitFiberRoot(rendererID, finishedWork, void 0, 128 === (finishedWork.current.flags & 128));
			} catch (err) {}
			if (null !== recoverableErrors) {
				finishedWork = ReactSharedInternals.T;
				passiveSubtreeMask = ReactDOMSharedInternals.p;
				ReactDOMSharedInternals.p = 2;
				ReactSharedInternals.T = null;
				try {
					for (var onRecoverableError = root.onRecoverableError, i = 0; i < recoverableErrors.length; i++) {
						var recoverableError = recoverableErrors[i];
						onRecoverableError(recoverableError.value, { componentStack: recoverableError.stack });
					}
				} finally {
					ReactSharedInternals.T = finishedWork, ReactDOMSharedInternals.p = passiveSubtreeMask;
				}
			}
			recoverableErrors = pendingViewTransitionEvents;
			onRecoverableError = pendingTransitionTypes;
			pendingTransitionTypes = null;
			if (null !== recoverableErrors && (pendingViewTransitionEvents = null, null === onRecoverableError && (onRecoverableError = []), null !== committedViewTransition)) for (recoverableError = 0; recoverableError < recoverableErrors.length; recoverableError++) finishedWork = (0, recoverableErrors[recoverableError])(onRecoverableError), void 0 !== finishedWork && committedViewTransition.finished.finally(finishedWork);
			0 !== (pendingEffectsLanes & 3) && flushPendingEffects();
			ensureRootIsScheduled(root);
			passiveSubtreeMask = root.pendingLanes;
			0 !== (lanes & 261930) && 0 !== (passiveSubtreeMask & 42) ? root === rootWithNestedUpdates ? nestedUpdateCount++ : (nestedUpdateCount = 0, rootWithNestedUpdates = root) : (nestedUpdateCount = 0, rootWithNestedUpdates = null);
			flushSyncWorkAcrossRoots_impl(0, !1);
		}
	}
	function releaseRootPooledCache(root, remainingLanes) {
		0 === (root.pooledCacheLanes &= remainingLanes) && (remainingLanes = root.pooledCache, null != remainingLanes && (root.pooledCache = null, releaseCache(remainingLanes)));
	}
	function flushPendingEffects() {
		null !== pendingViewTransition && (pendingViewTransition.skipTransition(), pendingViewTransition = null);
		flushMutationEffects();
		flushLayoutEffects();
		flushSpawnedWork();
		return flushPassiveEffects();
	}
	function flushPassiveEffects() {
		if (5 !== pendingEffectsStatus) return !1;
		var root = pendingEffectsRoot, remainingLanes = pendingEffectsRemainingLanes;
		pendingEffectsRemainingLanes = 0;
		var renderPriority = lanesToEventPriority(pendingEffectsLanes), prevTransition = ReactSharedInternals.T, previousPriority = ReactDOMSharedInternals.p;
		try {
			ReactDOMSharedInternals.p = 32 > renderPriority ? 32 : renderPriority;
			ReactSharedInternals.T = null;
			renderPriority = pendingPassiveTransitions;
			pendingPassiveTransitions = null;
			var root$jscomp$0 = pendingEffectsRoot, lanes = pendingEffectsLanes;
			pendingEffectsStatus = 0;
			pendingFinishedWork = pendingEffectsRoot = null;
			pendingEffectsLanes = 0;
			if (0 !== (executionContext & 6)) throw Error(formatProdErrorMessage(331));
			var prevExecutionContext = executionContext;
			executionContext |= 4;
			commitPassiveUnmountOnFiber(root$jscomp$0.current);
			commitPassiveMountOnFiber(root$jscomp$0, root$jscomp$0.current, lanes, renderPriority);
			executionContext = prevExecutionContext;
			flushSyncWorkAcrossRoots_impl(0, !1);
			if (injectedHook && "function" === typeof injectedHook.onPostCommitFiberRoot) try {
				injectedHook.onPostCommitFiberRoot(rendererID, root$jscomp$0);
			} catch (err) {}
			return !0;
		} finally {
			ReactDOMSharedInternals.p = previousPriority, ReactSharedInternals.T = prevTransition, releaseRootPooledCache(root, remainingLanes);
		}
	}
	function captureCommitPhaseErrorOnRoot(rootFiber, sourceFiber, error) {
		sourceFiber = createCapturedValueAtFiber(error, sourceFiber);
		sourceFiber = createRootErrorUpdate(rootFiber.stateNode, sourceFiber, 2);
		rootFiber = enqueueUpdate(rootFiber, sourceFiber, 2);
		null !== rootFiber && (markRootUpdated$1(rootFiber, 2), ensureRootIsScheduled(rootFiber));
	}
	function captureCommitPhaseError(sourceFiber, nearestMountedAncestor, error) {
		if (3 === sourceFiber.tag) captureCommitPhaseErrorOnRoot(sourceFiber, sourceFiber, error);
		else for (; null !== nearestMountedAncestor;) {
			if (3 === nearestMountedAncestor.tag) {
				captureCommitPhaseErrorOnRoot(nearestMountedAncestor, sourceFiber, error);
				break;
			} else if (1 === nearestMountedAncestor.tag) {
				var instance = nearestMountedAncestor.stateNode;
				if ("function" === typeof nearestMountedAncestor.type.getDerivedStateFromError || "function" === typeof instance.componentDidCatch && (null === legacyErrorBoundariesThatAlreadyFailed || !legacyErrorBoundariesThatAlreadyFailed.has(instance))) {
					sourceFiber = createCapturedValueAtFiber(error, sourceFiber);
					error = createClassErrorUpdate(2);
					instance = enqueueUpdate(nearestMountedAncestor, error, 2);
					null !== instance && (initializeClassErrorUpdate(error, instance, nearestMountedAncestor, sourceFiber), markRootUpdated$1(instance, 2), ensureRootIsScheduled(instance));
					break;
				}
			}
			nearestMountedAncestor = nearestMountedAncestor.return;
		}
	}
	function attachPingListener(root, wakeable, lanes) {
		var pingCache = root.pingCache;
		if (null === pingCache) {
			pingCache = root.pingCache = new PossiblyWeakMap();
			var threadIDs = /* @__PURE__ */ new Set();
			pingCache.set(wakeable, threadIDs);
		} else threadIDs = pingCache.get(wakeable), void 0 === threadIDs && (threadIDs = /* @__PURE__ */ new Set(), pingCache.set(wakeable, threadIDs));
		threadIDs.has(lanes) || (workInProgressRootDidAttachPingListener = !0, threadIDs.add(lanes), root = pingSuspendedRoot.bind(null, root, wakeable, lanes), wakeable.then(root, root));
	}
	function pingSuspendedRoot(root, wakeable, pingedLanes) {
		var pingCache = root.pingCache;
		null !== pingCache && pingCache.delete(wakeable);
		root.pingedLanes |= root.suspendedLanes & pingedLanes;
		root.warmLanes &= ~pingedLanes;
		workInProgressRoot === root && (workInProgressRootRenderLanes & pingedLanes) === pingedLanes && (4 === workInProgressRootExitStatus || 3 === workInProgressRootExitStatus && (workInProgressRootRenderLanes & 62914560) === workInProgressRootRenderLanes && 300 > now() - globalMostRecentFallbackTime ? 0 === (executionContext & 2) ? prepareFreshStack(root, 0) : workInProgressRootPingedLanes |= pingedLanes : workInProgressRootPingedLanes |= pingedLanes, workInProgressSuspendedRetryLanes === workInProgressRootRenderLanes && (workInProgressSuspendedRetryLanes = 0));
		ensureRootIsScheduled(root);
	}
	function retryTimedOutBoundary(boundaryFiber, retryLane) {
		0 === retryLane && (retryLane = claimNextRetryLane());
		boundaryFiber = enqueueConcurrentRenderForLane(boundaryFiber, retryLane);
		null !== boundaryFiber && (markRootUpdated$1(boundaryFiber, retryLane), ensureRootIsScheduled(boundaryFiber));
	}
	function retryDehydratedSuspenseBoundary(boundaryFiber) {
		var suspenseState = boundaryFiber.memoizedState, retryLane = 0;
		null !== suspenseState && (retryLane = suspenseState.retryLane);
		retryTimedOutBoundary(boundaryFiber, retryLane);
	}
	function resolveRetryWakeable(boundaryFiber, wakeable) {
		var retryLane = 0;
		switch (boundaryFiber.tag) {
			case 31:
			case 13:
				var retryCache = boundaryFiber.stateNode;
				var suspenseState = boundaryFiber.memoizedState;
				null !== suspenseState && (retryLane = suspenseState.retryLane);
				break;
			case 19:
				retryCache = boundaryFiber.stateNode;
				break;
			case 22:
				retryCache = boundaryFiber.stateNode._retryCache;
				break;
			default: throw Error(formatProdErrorMessage(314));
		}
		null !== retryCache && retryCache.delete(wakeable);
		retryTimedOutBoundary(boundaryFiber, retryLane);
	}
	function scheduleCallback$1(priorityLevel, callback) {
		return scheduleCallback$3(priorityLevel, callback);
	}
	var firstScheduledRoot = null;
	var lastScheduledRoot = null;
	var didScheduleMicrotask = !1;
	var mightHavePendingSyncWork = !1;
	var isFlushingWork = !1;
	var currentEventTransitionLane = 0;
	function ensureRootIsScheduled(root) {
		root !== lastScheduledRoot && null === root.next && (null === lastScheduledRoot ? firstScheduledRoot = lastScheduledRoot = root : lastScheduledRoot = lastScheduledRoot.next = root);
		mightHavePendingSyncWork = !0;
		didScheduleMicrotask || (didScheduleMicrotask = !0, scheduleImmediateRootScheduleTask());
	}
	function flushSyncWorkAcrossRoots_impl(syncTransitionLanes, onlyLegacy) {
		if (!isFlushingWork && mightHavePendingSyncWork) {
			isFlushingWork = !0;
			do {
				var didPerformSomeWork = !1;
				for (var root$190 = firstScheduledRoot; null !== root$190;) {
					if (!onlyLegacy) if (0 !== syncTransitionLanes) {
						var pendingLanes = root$190.pendingLanes;
						if (0 === pendingLanes) var JSCompiler_inline_result = 0;
						else {
							var suspendedLanes = root$190.suspendedLanes, pingedLanes = root$190.pingedLanes;
							JSCompiler_inline_result = (1 << 31 - clz32(42 | syncTransitionLanes) + 1) - 1;
							JSCompiler_inline_result &= pendingLanes & ~(suspendedLanes & ~pingedLanes);
							JSCompiler_inline_result = JSCompiler_inline_result & 0xc000095 ? JSCompiler_inline_result & 0xc000095 | 1 : JSCompiler_inline_result ? JSCompiler_inline_result | 2 : 0;
						}
						0 !== JSCompiler_inline_result && (didPerformSomeWork = !0, performSyncWorkOnRoot(root$190, JSCompiler_inline_result));
					} else JSCompiler_inline_result = workInProgressRootRenderLanes, JSCompiler_inline_result = getNextLanes(root$190, root$190 === workInProgressRoot ? JSCompiler_inline_result : 0, null !== root$190.cancelPendingCommit || -1 !== root$190.timeoutHandle), 0 === (JSCompiler_inline_result & 3) || checkIfRootIsPrerendering(root$190, JSCompiler_inline_result) || (didPerformSomeWork = !0, performSyncWorkOnRoot(root$190, JSCompiler_inline_result));
					root$190 = root$190.next;
				}
			} while (didPerformSomeWork);
			isFlushingWork = !1;
		}
	}
	function processRootScheduleInImmediateTask() {
		processRootScheduleInMicrotask();
	}
	function processRootScheduleInMicrotask() {
		mightHavePendingSyncWork = didScheduleMicrotask = !1;
		var syncTransitionLanes = 0;
		0 !== currentEventTransitionLane && shouldAttemptEagerTransition() && (syncTransitionLanes = currentEventTransitionLane);
		for (var currentTime = now(), prev = null, root = firstScheduledRoot; null !== root;) {
			var next = root.next, nextLanes = scheduleTaskForRootDuringMicrotask(root, currentTime);
			if (0 === nextLanes) root.next = null, null === prev ? firstScheduledRoot = next : prev.next = next, null === next && (lastScheduledRoot = prev);
			else if (prev = root, 0 !== syncTransitionLanes || 0 !== (nextLanes & 3)) mightHavePendingSyncWork = !0;
			root = next;
		}
		0 !== pendingEffectsStatus && 5 !== pendingEffectsStatus || flushSyncWorkAcrossRoots_impl(syncTransitionLanes, !1);
		0 !== currentEventTransitionLane && (currentEventTransitionLane = 0);
	}
	function scheduleTaskForRootDuringMicrotask(root, currentTime) {
		for (var suspendedLanes = root.suspendedLanes, pingedLanes = root.pingedLanes, expirationTimes = root.expirationTimes, lanes = root.pendingLanes & -62914561; 0 < lanes;) {
			var index$5 = 31 - clz32(lanes), lane = 1 << index$5, expirationTime = expirationTimes[index$5];
			if (-1 === expirationTime) {
				if (0 === (lane & suspendedLanes) || 0 !== (lane & pingedLanes)) expirationTimes[index$5] = computeExpirationTime(lane, currentTime);
			} else expirationTime <= currentTime && (root.expiredLanes |= lane);
			lanes &= ~lane;
		}
		currentTime = workInProgressRoot;
		suspendedLanes = workInProgressRootRenderLanes;
		suspendedLanes = getNextLanes(root, root === currentTime ? suspendedLanes : 0, null !== root.cancelPendingCommit || -1 !== root.timeoutHandle);
		pingedLanes = root.callbackNode;
		if (0 === suspendedLanes || root === currentTime && (2 === workInProgressSuspendedReason || 9 === workInProgressSuspendedReason) || null !== root.cancelPendingCommit) return null !== pingedLanes && null !== pingedLanes && cancelCallback$1(pingedLanes), root.callbackNode = null, root.callbackPriority = 0;
		if (0 === (suspendedLanes & 3) || checkIfRootIsPrerendering(root, suspendedLanes)) {
			currentTime = suspendedLanes & -suspendedLanes;
			if (currentTime === root.callbackPriority) return currentTime;
			null !== pingedLanes && cancelCallback$1(pingedLanes);
			switch (lanesToEventPriority(suspendedLanes)) {
				case 2:
				case 8:
					suspendedLanes = UserBlockingPriority;
					break;
				case 32:
					suspendedLanes = NormalPriority$1;
					break;
				case 268435456:
					suspendedLanes = IdlePriority;
					break;
				default: suspendedLanes = NormalPriority$1;
			}
			pingedLanes = performWorkOnRootViaSchedulerTask.bind(null, root);
			suspendedLanes = scheduleCallback$3(suspendedLanes, pingedLanes);
			root.callbackPriority = currentTime;
			root.callbackNode = suspendedLanes;
			return currentTime;
		}
		null !== pingedLanes && null !== pingedLanes && cancelCallback$1(pingedLanes);
		root.callbackPriority = 2;
		root.callbackNode = null;
		return 2;
	}
	function performWorkOnRootViaSchedulerTask(root, didTimeout) {
		if (0 !== pendingEffectsStatus && 5 !== pendingEffectsStatus) return root.callbackNode = null, root.callbackPriority = 0, null;
		var originalCallbackNode = root.callbackNode;
		if (flushPendingEffects() && root.callbackNode !== originalCallbackNode) return null;
		var workInProgressRootRenderLanes$jscomp$0 = workInProgressRootRenderLanes;
		workInProgressRootRenderLanes$jscomp$0 = getNextLanes(root, root === workInProgressRoot ? workInProgressRootRenderLanes$jscomp$0 : 0, null !== root.cancelPendingCommit || -1 !== root.timeoutHandle);
		if (0 === workInProgressRootRenderLanes$jscomp$0) return null;
		performWorkOnRoot(root, workInProgressRootRenderLanes$jscomp$0, didTimeout);
		scheduleTaskForRootDuringMicrotask(root, now());
		return null != root.callbackNode && root.callbackNode === originalCallbackNode ? performWorkOnRootViaSchedulerTask.bind(null, root) : null;
	}
	function performSyncWorkOnRoot(root, lanes) {
		if (flushPendingEffects()) return null;
		performWorkOnRoot(root, lanes, !0);
	}
	function scheduleImmediateRootScheduleTask() {
		scheduleMicrotask(function() {
			0 !== (executionContext & 6) ? scheduleCallback$3(ImmediatePriority, processRootScheduleInImmediateTask) : processRootScheduleInMicrotask();
		});
	}
	function requestTransitionLane() {
		if (0 === currentEventTransitionLane) {
			var actionScopeLane = currentEntangledLane;
			0 === actionScopeLane && (actionScopeLane = nextTransitionUpdateLane, nextTransitionUpdateLane <<= 1, 0 === (nextTransitionUpdateLane & 261888) && (nextTransitionUpdateLane = 256));
			currentEventTransitionLane = actionScopeLane;
		}
		return currentEventTransitionLane;
	}
	function coerceFormActionProp(actionProp) {
		return null == actionProp || "symbol" === typeof actionProp || "boolean" === typeof actionProp ? null : "function" === typeof actionProp ? actionProp : sanitizeURL(actionProp);
	}
	function extractEvents$1(dispatchQueue, domEventName, maybeTargetInst, nativeEvent, nativeEventTarget) {
		if ("submit" === domEventName && maybeTargetInst && maybeTargetInst.stateNode === nativeEventTarget) {
			var action = coerceFormActionProp((nativeEventTarget[internalPropsKey] || null).action), submitter = nativeEvent.submitter;
			submitter && (domEventName = (domEventName = submitter[internalPropsKey] || null) ? coerceFormActionProp(domEventName.formAction) : submitter.getAttribute("formAction"), null !== domEventName && (action = domEventName, submitter = null));
			var event = new SyntheticEvent("action", "action", null, nativeEvent, nativeEventTarget);
			dispatchQueue.push({
				event,
				listeners: [{
					instance: null,
					listener: function() {
						if (nativeEvent.defaultPrevented) {
							if (0 !== currentEventTransitionLane) {
								var formData = new FormData(nativeEventTarget, submitter);
								startHostTransition(maybeTargetInst, {
									pending: !0,
									data: formData,
									method: nativeEventTarget.method,
									action
								}, null, formData);
							}
						} else "function" === typeof action && (event.preventDefault(), formData = new FormData(nativeEventTarget, submitter), startHostTransition(maybeTargetInst, {
							pending: !0,
							data: formData,
							method: nativeEventTarget.method,
							action
						}, action, formData));
					},
					currentTarget: nativeEventTarget
				}]
			});
		}
	}
	for (var i$jscomp$inline_1667 = 0; i$jscomp$inline_1667 < simpleEventPluginEvents.length; i$jscomp$inline_1667++) {
		var eventName$jscomp$inline_1668 = simpleEventPluginEvents[i$jscomp$inline_1667];
		registerSimpleEvent(eventName$jscomp$inline_1668.toLowerCase(), "on" + (eventName$jscomp$inline_1668[0].toUpperCase() + eventName$jscomp$inline_1668.slice(1)));
	}
	registerSimpleEvent(ANIMATION_END, "onAnimationEnd");
	registerSimpleEvent(ANIMATION_ITERATION, "onAnimationIteration");
	registerSimpleEvent(ANIMATION_START, "onAnimationStart");
	registerSimpleEvent("dblclick", "onDoubleClick");
	registerSimpleEvent("focusin", "onFocus");
	registerSimpleEvent("focusout", "onBlur");
	registerSimpleEvent(TRANSITION_RUN, "onTransitionRun");
	registerSimpleEvent(TRANSITION_START, "onTransitionStart");
	registerSimpleEvent(TRANSITION_CANCEL, "onTransitionCancel");
	registerSimpleEvent(TRANSITION_END, "onTransitionEnd");
	registerDirectEvent("onMouseEnter", ["mouseout", "mouseover"]);
	registerDirectEvent("onMouseLeave", ["mouseout", "mouseover"]);
	registerDirectEvent("onPointerEnter", ["pointerout", "pointerover"]);
	registerDirectEvent("onPointerLeave", ["pointerout", "pointerover"]);
	registerTwoPhaseEvent("onChange", "change click focusin focusout input keydown keyup selectionchange".split(" "));
	registerTwoPhaseEvent("onSelect", "focusout contextmenu dragend focusin keydown keyup mousedown mouseup selectionchange".split(" "));
	registerTwoPhaseEvent("onBeforeInput", [
		"compositionend",
		"keypress",
		"textInput",
		"paste"
	]);
	registerTwoPhaseEvent("onCompositionEnd", "compositionend focusout keydown keypress keyup mousedown".split(" "));
	registerTwoPhaseEvent("onCompositionStart", "compositionstart focusout keydown keypress keyup mousedown".split(" "));
	registerTwoPhaseEvent("onCompositionUpdate", "compositionupdate focusout keydown keypress keyup mousedown".split(" "));
	var mediaEventTypes = "abort canplay canplaythrough durationchange emptied encrypted ended error loadeddata loadedmetadata loadstart pause play playing progress ratechange resize seeked seeking stalled suspend timeupdate volumechange waiting".split(" ");
	var nonDelegatedEvents = new Set("beforetoggle cancel close invalid load scroll scrollend toggle".split(" ").concat(mediaEventTypes));
	function processDispatchQueue(dispatchQueue, eventSystemFlags) {
		eventSystemFlags = 0 !== (eventSystemFlags & 4);
		for (var i = 0; i < dispatchQueue.length; i++) {
			var _dispatchQueue$i = dispatchQueue[i], event = _dispatchQueue$i.event;
			_dispatchQueue$i = _dispatchQueue$i.listeners;
			a: {
				var previousInstance = void 0;
				if (eventSystemFlags) for (var i$jscomp$0 = _dispatchQueue$i.length - 1; 0 <= i$jscomp$0; i$jscomp$0--) {
					var _dispatchListeners$i = _dispatchQueue$i[i$jscomp$0], instance = _dispatchListeners$i.instance, currentTarget = _dispatchListeners$i.currentTarget;
					_dispatchListeners$i = _dispatchListeners$i.listener;
					if (instance !== previousInstance && event.isPropagationStopped()) break a;
					previousInstance = _dispatchListeners$i;
					event.currentTarget = currentTarget;
					try {
						previousInstance(event);
					} catch (error) {
						reportGlobalError(error);
					}
					event.currentTarget = null;
					previousInstance = instance;
				}
				else for (i$jscomp$0 = 0; i$jscomp$0 < _dispatchQueue$i.length; i$jscomp$0++) {
					_dispatchListeners$i = _dispatchQueue$i[i$jscomp$0];
					instance = _dispatchListeners$i.instance;
					currentTarget = _dispatchListeners$i.currentTarget;
					_dispatchListeners$i = _dispatchListeners$i.listener;
					if (instance !== previousInstance && event.isPropagationStopped()) break a;
					previousInstance = _dispatchListeners$i;
					event.currentTarget = currentTarget;
					try {
						previousInstance(event);
					} catch (error) {
						reportGlobalError(error);
					}
					event.currentTarget = null;
					previousInstance = instance;
				}
			}
		}
	}
	function listenToNonDelegatedEvent(domEventName, targetElement) {
		var JSCompiler_inline_result = targetElement[internalEventHandlersKey];
		void 0 === JSCompiler_inline_result && (JSCompiler_inline_result = targetElement[internalEventHandlersKey] = /* @__PURE__ */ new Set());
		var listenerSetKey = domEventName + "__bubble";
		JSCompiler_inline_result.has(listenerSetKey) || (addTrappedEventListener(targetElement, domEventName, 2, !1), JSCompiler_inline_result.add(listenerSetKey));
	}
	function listenToNativeEvent(domEventName, isCapturePhaseListener, target) {
		var eventSystemFlags = 0;
		isCapturePhaseListener && (eventSystemFlags |= 4);
		addTrappedEventListener(target, domEventName, eventSystemFlags, isCapturePhaseListener);
	}
	var listeningMarker = "_reactListening" + Math.random().toString(36).slice(2);
	function listenToAllSupportedEvents(rootContainerElement) {
		if (!rootContainerElement[listeningMarker]) {
			rootContainerElement[listeningMarker] = !0;
			allNativeEvents.forEach(function(domEventName) {
				"selectionchange" !== domEventName && (nonDelegatedEvents.has(domEventName) || listenToNativeEvent(domEventName, !1, rootContainerElement), listenToNativeEvent(domEventName, !0, rootContainerElement));
			});
			var ownerDocument = 9 === rootContainerElement.nodeType ? rootContainerElement : rootContainerElement.ownerDocument;
			null === ownerDocument || ownerDocument[listeningMarker] || (ownerDocument[listeningMarker] = !0, listenToNativeEvent("selectionchange", !1, ownerDocument));
		}
	}
	function addTrappedEventListener(targetContainer, domEventName, eventSystemFlags, isCapturePhaseListener) {
		switch (getEventPriority(domEventName)) {
			case 2:
				var listenerWrapper = dispatchDiscreteEvent;
				break;
			case 8:
				listenerWrapper = dispatchContinuousEvent;
				break;
			default: listenerWrapper = dispatchEvent;
		}
		eventSystemFlags = listenerWrapper.bind(null, domEventName, eventSystemFlags, targetContainer);
		listenerWrapper = void 0;
		!passiveBrowserEventsSupported || "touchstart" !== domEventName && "touchmove" !== domEventName && "wheel" !== domEventName || (listenerWrapper = !0);
		isCapturePhaseListener ? void 0 !== listenerWrapper ? targetContainer.addEventListener(domEventName, eventSystemFlags, {
			capture: !0,
			passive: listenerWrapper
		}) : targetContainer.addEventListener(domEventName, eventSystemFlags, !0) : void 0 !== listenerWrapper ? targetContainer.addEventListener(domEventName, eventSystemFlags, { passive: listenerWrapper }) : targetContainer.addEventListener(domEventName, eventSystemFlags, !1);
	}
	function dispatchEventForPluginEventSystem(domEventName, eventSystemFlags, nativeEvent, targetInst$jscomp$0, targetContainer) {
		var ancestorInst = targetInst$jscomp$0;
		if (0 === (eventSystemFlags & 1) && 0 === (eventSystemFlags & 2) && null !== targetInst$jscomp$0) a: for (;;) {
			if (null === targetInst$jscomp$0) return;
			var nodeTag = targetInst$jscomp$0.tag;
			if (3 === nodeTag || 4 === nodeTag) {
				var container = targetInst$jscomp$0.stateNode.containerInfo;
				if (container === targetContainer) break;
				if (4 === nodeTag) for (nodeTag = targetInst$jscomp$0.return; null !== nodeTag;) {
					var grandTag = nodeTag.tag;
					if ((3 === grandTag || 4 === grandTag) && nodeTag.stateNode.containerInfo === targetContainer) return;
					nodeTag = nodeTag.return;
				}
				for (; null !== container;) {
					nodeTag = getClosestInstanceFromNode(container);
					if (null === nodeTag) return;
					grandTag = nodeTag.tag;
					if (5 === grandTag || 6 === grandTag || 26 === grandTag || 27 === grandTag) {
						targetInst$jscomp$0 = ancestorInst = nodeTag;
						continue a;
					}
					container = container.parentNode;
				}
			}
			targetInst$jscomp$0 = targetInst$jscomp$0.return;
		}
		batchedUpdates$1(function() {
			var targetInst = ancestorInst, nativeEventTarget = getEventTarget(nativeEvent), dispatchQueue = [];
			a: {
				var reactName = topLevelEventsToReactNames.get(domEventName);
				if (void 0 !== reactName) {
					var SyntheticEventCtor = SyntheticEvent, reactEventType = domEventName;
					switch (domEventName) {
						case "keypress": if (0 === getEventCharCode(nativeEvent)) break a;
						case "keydown":
						case "keyup":
							SyntheticEventCtor = SyntheticKeyboardEvent;
							break;
						case "focusin":
							reactEventType = "focus";
							SyntheticEventCtor = SyntheticFocusEvent;
							break;
						case "focusout":
							reactEventType = "blur";
							SyntheticEventCtor = SyntheticFocusEvent;
							break;
						case "beforeblur":
						case "afterblur":
							SyntheticEventCtor = SyntheticFocusEvent;
							break;
						case "click": if (2 === nativeEvent.button) break a;
						case "auxclick":
						case "dblclick":
						case "mousedown":
						case "mousemove":
						case "mouseup":
						case "mouseout":
						case "mouseover":
						case "contextmenu":
							SyntheticEventCtor = SyntheticMouseEvent;
							break;
						case "drag":
						case "dragend":
						case "dragenter":
						case "dragexit":
						case "dragleave":
						case "dragover":
						case "dragstart":
						case "drop":
							SyntheticEventCtor = SyntheticDragEvent;
							break;
						case "touchcancel":
						case "touchend":
						case "touchmove":
						case "touchstart":
							SyntheticEventCtor = SyntheticTouchEvent;
							break;
						case ANIMATION_END:
						case ANIMATION_ITERATION:
						case ANIMATION_START:
							SyntheticEventCtor = SyntheticAnimationEvent;
							break;
						case TRANSITION_END:
							SyntheticEventCtor = SyntheticTransitionEvent;
							break;
						case "scroll":
						case "scrollend":
							SyntheticEventCtor = SyntheticUIEvent;
							break;
						case "wheel":
							SyntheticEventCtor = SyntheticWheelEvent;
							break;
						case "copy":
						case "cut":
						case "paste":
							SyntheticEventCtor = SyntheticClipboardEvent;
							break;
						case "gotpointercapture":
						case "lostpointercapture":
						case "pointercancel":
						case "pointerdown":
						case "pointermove":
						case "pointerout":
						case "pointerover":
						case "pointerup":
							SyntheticEventCtor = SyntheticPointerEvent;
							break;
						case "submit":
							SyntheticEventCtor = SyntheticSubmitEvent;
							break;
						case "toggle":
						case "beforetoggle": SyntheticEventCtor = SyntheticToggleEvent;
					}
					var inCapturePhase = 0 !== (eventSystemFlags & 4), accumulateTargetOnly = !inCapturePhase && ("scroll" === domEventName || "scrollend" === domEventName), reactEventName = inCapturePhase ? null !== reactName ? reactName + "Capture" : null : reactName;
					inCapturePhase = [];
					for (var instance = targetInst, lastHostComponent; null !== instance;) {
						var _instance = instance;
						lastHostComponent = _instance.stateNode;
						_instance = _instance.tag;
						5 !== _instance && 26 !== _instance && 27 !== _instance || null === lastHostComponent || null === reactEventName || (_instance = getListener(instance, reactEventName), null != _instance && inCapturePhase.push(createDispatchListener(instance, _instance, lastHostComponent)));
						if (accumulateTargetOnly) break;
						instance = instance.return;
					}
					0 < inCapturePhase.length && (reactName = new SyntheticEventCtor(reactName, reactEventType, null, nativeEvent, nativeEventTarget), dispatchQueue.push({
						event: reactName,
						listeners: inCapturePhase
					}));
				}
			}
			if (0 === (eventSystemFlags & 7)) {
				a: {
					SyntheticEventCtor = "mouseover" === domEventName || "pointerover" === domEventName;
					reactName = "mouseout" === domEventName || "pointerout" === domEventName;
					if (SyntheticEventCtor && nativeEvent !== currentReplayingEvent && (reactEventType = nativeEvent.relatedTarget || nativeEvent.fromElement) && (getClosestInstanceFromNode(reactEventType) || reactEventType[internalContainerInstanceKey])) break a;
					if (reactName || SyntheticEventCtor) {
						reactEventType = nativeEventTarget.window === nativeEventTarget ? nativeEventTarget : (SyntheticEventCtor = nativeEventTarget.ownerDocument) ? SyntheticEventCtor.defaultView || SyntheticEventCtor.parentWindow : window;
						if (reactName) {
							if (SyntheticEventCtor = nativeEvent.relatedTarget || nativeEvent.toElement, reactName = targetInst, SyntheticEventCtor = SyntheticEventCtor ? getClosestInstanceFromNode(SyntheticEventCtor) : null, null !== SyntheticEventCtor && (accumulateTargetOnly = getNearestMountedFiber(SyntheticEventCtor), inCapturePhase = SyntheticEventCtor.tag, SyntheticEventCtor !== accumulateTargetOnly || 5 !== inCapturePhase && 27 !== inCapturePhase && 6 !== inCapturePhase)) SyntheticEventCtor = null;
						} else reactName = null, SyntheticEventCtor = targetInst;
						if (reactName !== SyntheticEventCtor) {
							inCapturePhase = SyntheticMouseEvent;
							_instance = "onMouseLeave";
							reactEventName = "onMouseEnter";
							instance = "mouse";
							if ("pointerout" === domEventName || "pointerover" === domEventName) inCapturePhase = SyntheticPointerEvent, _instance = "onPointerLeave", reactEventName = "onPointerEnter", instance = "pointer";
							accumulateTargetOnly = null == reactName ? reactEventType : getNodeFromInstance(reactName);
							lastHostComponent = null == SyntheticEventCtor ? reactEventType : getNodeFromInstance(SyntheticEventCtor);
							reactEventType = new inCapturePhase(_instance, instance + "leave", reactName, nativeEvent, nativeEventTarget);
							reactEventType.target = accumulateTargetOnly;
							reactEventType.relatedTarget = lastHostComponent;
							_instance = null;
							getClosestInstanceFromNode(nativeEventTarget) === targetInst && (inCapturePhase = new inCapturePhase(reactEventName, instance + "enter", SyntheticEventCtor, nativeEvent, nativeEventTarget), inCapturePhase.target = lastHostComponent, inCapturePhase.relatedTarget = accumulateTargetOnly, _instance = inCapturePhase);
							accumulateTargetOnly = _instance;
							inCapturePhase = reactName && SyntheticEventCtor ? getLowestCommonAncestor(reactName, SyntheticEventCtor, getParent) : null;
							null !== reactName && accumulateEnterLeaveListenersForEvent(dispatchQueue, reactEventType, reactName, inCapturePhase, !1);
							null !== SyntheticEventCtor && null !== accumulateTargetOnly && accumulateEnterLeaveListenersForEvent(dispatchQueue, accumulateTargetOnly, SyntheticEventCtor, inCapturePhase, !0);
						}
					}
				}
				a: {
					reactName = targetInst ? getNodeFromInstance(targetInst) : window;
					SyntheticEventCtor = reactName.nodeName && reactName.nodeName.toLowerCase();
					if ("select" === SyntheticEventCtor || "input" === SyntheticEventCtor && "file" === reactName.type) var getTargetInstFunc = getTargetInstForChangeEvent;
					else if (isTextInputElement(reactName)) if (isInputEventSupported) getTargetInstFunc = getTargetInstForInputOrChangeEvent;
					else {
						getTargetInstFunc = getTargetInstForInputEventPolyfill;
						var handleEventFunc = handleEventsForInputEventPolyfill;
					}
					else SyntheticEventCtor = reactName.nodeName, !SyntheticEventCtor || "input" !== SyntheticEventCtor.toLowerCase() || "checkbox" !== reactName.type && "radio" !== reactName.type ? targetInst && isCustomElement(targetInst.elementType) && (getTargetInstFunc = getTargetInstForChangeEvent) : getTargetInstFunc = getTargetInstForClickEvent;
					if (getTargetInstFunc && (getTargetInstFunc = getTargetInstFunc(domEventName, targetInst))) {
						createAndAccumulateChangeEvent(dispatchQueue, getTargetInstFunc, nativeEvent, nativeEventTarget);
						break a;
					}
					handleEventFunc && handleEventFunc(domEventName, reactName, targetInst);
				}
				handleEventFunc = targetInst ? getNodeFromInstance(targetInst) : window;
				switch (domEventName) {
					case "focusin":
						if (isTextInputElement(handleEventFunc) || "true" === handleEventFunc.contentEditable) activeElement = handleEventFunc, activeElementInst = targetInst, lastSelection = null;
						break;
					case "focusout":
						lastSelection = activeElementInst = activeElement = null;
						break;
					case "mousedown":
						mouseDown = !0;
						break;
					case "contextmenu":
					case "mouseup":
					case "dragend":
						mouseDown = !1;
						constructSelectEvent(dispatchQueue, nativeEvent, nativeEventTarget);
						break;
					case "selectionchange": if (skipSelectionChangeEvent) break;
					case "keydown":
					case "keyup": constructSelectEvent(dispatchQueue, nativeEvent, nativeEventTarget);
				}
				var fallbackData;
				if (canUseCompositionEvent) b: {
					switch (domEventName) {
						case "compositionstart":
							var eventType = "onCompositionStart";
							break b;
						case "compositionend":
							eventType = "onCompositionEnd";
							break b;
						case "compositionupdate":
							eventType = "onCompositionUpdate";
							break b;
					}
					eventType = void 0;
				}
				else isComposing ? isFallbackCompositionEnd(domEventName, nativeEvent) && (eventType = "onCompositionEnd") : "keydown" === domEventName && 229 === nativeEvent.keyCode && (eventType = "onCompositionStart");
				eventType && (useFallbackCompositionData && "ko" !== nativeEvent.locale && (isComposing || "onCompositionStart" !== eventType ? "onCompositionEnd" === eventType && isComposing && (fallbackData = getData()) : (root = nativeEventTarget, startText = "value" in root ? root.value : root.textContent, isComposing = !0)), handleEventFunc = accumulateTwoPhaseListeners(targetInst, eventType), 0 < handleEventFunc.length && (eventType = new SyntheticCompositionEvent(eventType, domEventName, null, nativeEvent, nativeEventTarget), dispatchQueue.push({
					event: eventType,
					listeners: handleEventFunc
				}), fallbackData ? eventType.data = fallbackData : (fallbackData = getDataFromCustomEvent(nativeEvent), null !== fallbackData && (eventType.data = fallbackData))));
				if (fallbackData = canUseTextInputEvent ? getNativeBeforeInputChars(domEventName, nativeEvent) : getFallbackBeforeInputChars(domEventName, nativeEvent)) eventType = accumulateTwoPhaseListeners(targetInst, "onBeforeInput"), 0 < eventType.length && (handleEventFunc = new SyntheticCompositionEvent("onBeforeInput", "beforeinput", null, nativeEvent, nativeEventTarget), dispatchQueue.push({
					event: handleEventFunc,
					listeners: eventType
				}), handleEventFunc.data = fallbackData);
				extractEvents$1(dispatchQueue, domEventName, targetInst, nativeEvent, nativeEventTarget);
			}
			processDispatchQueue(dispatchQueue, eventSystemFlags);
		});
	}
	function createDispatchListener(instance, listener, currentTarget) {
		return {
			instance,
			listener,
			currentTarget
		};
	}
	function accumulateTwoPhaseListeners(targetFiber, reactName) {
		for (var captureName = reactName + "Capture", listeners = []; null !== targetFiber;) {
			var _instance2 = targetFiber, stateNode = _instance2.stateNode;
			_instance2 = _instance2.tag;
			5 !== _instance2 && 26 !== _instance2 && 27 !== _instance2 || null === stateNode || (_instance2 = getListener(targetFiber, captureName), null != _instance2 && listeners.unshift(createDispatchListener(targetFiber, _instance2, stateNode)), _instance2 = getListener(targetFiber, reactName), null != _instance2 && listeners.push(createDispatchListener(targetFiber, _instance2, stateNode)));
			if (3 === targetFiber.tag) return listeners;
			targetFiber = targetFiber.return;
		}
		return [];
	}
	function getParent(inst) {
		if (null === inst) return null;
		do
			inst = inst.return;
		while (inst && 5 !== inst.tag && 27 !== inst.tag);
		return inst ? inst : null;
	}
	function accumulateEnterLeaveListenersForEvent(dispatchQueue, event, target, common, inCapturePhase) {
		for (var registrationName = event._reactName, listeners = []; null !== target && target !== common;) {
			var _instance3 = target, alternate = _instance3.alternate, stateNode = _instance3.stateNode;
			_instance3 = _instance3.tag;
			if (null !== alternate && alternate === common) break;
			5 !== _instance3 && 26 !== _instance3 && 27 !== _instance3 || null === stateNode || (alternate = stateNode, inCapturePhase ? (stateNode = getListener(target, registrationName), null != stateNode && listeners.unshift(createDispatchListener(target, stateNode, alternate))) : inCapturePhase || (stateNode = getListener(target, registrationName), null != stateNode && listeners.push(createDispatchListener(target, stateNode, alternate))));
			target = target.return;
		}
		0 !== listeners.length && dispatchQueue.push({
			event,
			listeners
		});
	}
	var NORMALIZE_NEWLINES_REGEX = /\r\n?/g;
	var NORMALIZE_NULL_AND_REPLACEMENT_REGEX = /\u0000|\uFFFD/g;
	function normalizeMarkupForTextOrAttribute(markup) {
		return ("string" === typeof markup ? markup : "" + markup).replace(NORMALIZE_NEWLINES_REGEX, "\n").replace(NORMALIZE_NULL_AND_REPLACEMENT_REGEX, "");
	}
	function checkForUnmatchedText(serverText, clientText) {
		clientText = normalizeMarkupForTextOrAttribute(clientText);
		return normalizeMarkupForTextOrAttribute(serverText) === clientText ? !0 : !1;
	}
	function setProp(domElement, tag, key, value, props, prevValue) {
		switch (key) {
			case "children":
				if ("string" === typeof value) "body" === tag || "textarea" === tag && "" === value || setTextContent(domElement, value);
				else if ("number" === typeof value || "bigint" === typeof value) "body" !== tag && setTextContent(domElement, "" + value);
				else return;
				break;
			case "className":
				setValueForKnownAttribute(domElement, "class", value);
				break;
			case "tabIndex":
				setValueForKnownAttribute(domElement, "tabindex", value);
				break;
			case "dir":
			case "role":
			case "viewBox":
			case "width":
			case "height":
				setValueForKnownAttribute(domElement, key, value);
				break;
			case "style":
				setValueForStyles(domElement, value, prevValue);
				return;
			case "data": if ("object" !== tag) {
				setValueForKnownAttribute(domElement, "data", value);
				break;
			}
			case "src":
			case "href":
				if ("" === value && ("a" !== tag || "href" !== key)) {
					domElement.removeAttribute(key);
					break;
				}
				if (null == value || "function" === typeof value || "symbol" === typeof value || "boolean" === typeof value) {
					domElement.removeAttribute(key);
					break;
				}
				value = sanitizeURL(value);
				domElement.setAttribute(key, value);
				break;
			case "action":
			case "formAction":
				if ("function" === typeof value) {
					domElement.setAttribute(key, "javascript:throw new Error('A React form was unexpectedly submitted. If you called form.submit() manually, consider using form.requestSubmit() instead. If you\\'re trying to use event.stopPropagation() in a submit event handler, consider also calling event.preventDefault().')");
					break;
				} else "function" === typeof prevValue && ("formAction" === key ? ("input" !== tag && setProp(domElement, tag, "name", props.name, props, null), setProp(domElement, tag, "formEncType", props.formEncType, props, null), setProp(domElement, tag, "formMethod", props.formMethod, props, null), setProp(domElement, tag, "formTarget", props.formTarget, props, null)) : (setProp(domElement, tag, "encType", props.encType, props, null), setProp(domElement, tag, "method", props.method, props, null), setProp(domElement, tag, "target", props.target, props, null)));
				if (null == value || "symbol" === typeof value || "boolean" === typeof value) {
					domElement.removeAttribute(key);
					break;
				}
				value = sanitizeURL(value);
				domElement.setAttribute(key, value);
				break;
			case "onClick":
				null != value && (domElement.onclick = noop$1);
				return;
			case "onScroll":
				null != value && listenToNonDelegatedEvent("scroll", domElement);
				return;
			case "onScrollEnd":
				null != value && listenToNonDelegatedEvent("scrollend", domElement);
				return;
			case "dangerouslySetInnerHTML":
				if (null != value) {
					if ("object" !== typeof value || !("__html" in value)) throw Error(formatProdErrorMessage(61));
					key = value.__html;
					if (null != key) {
						if (null != props.children) throw Error(formatProdErrorMessage(60));
						(null != prevValue ? prevValue.__html : void 0) !== key && (domElement.innerHTML = key);
					}
				}
				break;
			case "multiple":
				domElement.multiple = value && "function" !== typeof value && "symbol" !== typeof value;
				break;
			case "muted":
				domElement.muted = value && "function" !== typeof value && "symbol" !== typeof value;
				break;
			case "suppressContentEditableWarning":
			case "suppressHydrationWarning":
			case "defaultValue":
			case "defaultChecked":
			case "innerHTML":
			case "ref": break;
			case "autoFocus": break;
			case "xlinkHref":
				if (null == value || "function" === typeof value || "boolean" === typeof value || "symbol" === typeof value) {
					domElement.removeAttribute("xlink:href");
					break;
				}
				key = sanitizeURL(value);
				domElement.setAttributeNS("http://www.w3.org/1999/xlink", "xlink:href", key);
				break;
			case "contentEditable":
			case "spellCheck":
			case "draggable":
			case "value":
			case "autoReverse":
			case "externalResourcesRequired":
			case "focusable":
			case "preserveAlpha":
				null != value && "function" !== typeof value && "symbol" !== typeof value ? domElement.setAttribute(key, value) : domElement.removeAttribute(key);
				break;
			case "inert":
			case "allowFullScreen":
			case "async":
			case "autoPlay":
			case "controls":
			case "credentialless":
			case "default":
			case "defer":
			case "disabled":
			case "disablePictureInPicture":
			case "disableRemotePlayback":
			case "formNoValidate":
			case "hidden":
			case "loop":
			case "noModule":
			case "noValidate":
			case "open":
			case "playsInline":
			case "readOnly":
			case "required":
			case "reversed":
			case "scoped":
			case "seamless":
			case "itemScope":
				value && "function" !== typeof value && "symbol" !== typeof value ? domElement.setAttribute(key, "") : domElement.removeAttribute(key);
				break;
			case "capture":
			case "download":
				!0 === value ? domElement.setAttribute(key, "") : !1 !== value && null != value && "function" !== typeof value && "symbol" !== typeof value ? domElement.setAttribute(key, value) : domElement.removeAttribute(key);
				break;
			case "cols":
			case "rows":
			case "size":
			case "span":
				null != value && "function" !== typeof value && "symbol" !== typeof value && !isNaN(value) && 1 <= value ? domElement.setAttribute(key, value) : domElement.removeAttribute(key);
				break;
			case "rowSpan":
			case "start":
				null == value || "function" === typeof value || "symbol" === typeof value || isNaN(value) ? domElement.removeAttribute(key) : domElement.setAttribute(key, value);
				break;
			case "popover":
				listenToNonDelegatedEvent("beforetoggle", domElement);
				listenToNonDelegatedEvent("toggle", domElement);
				setValueForAttribute(domElement, "popover", value);
				break;
			case "xlinkActuate":
				setValueForNamespacedAttribute(domElement, "http://www.w3.org/1999/xlink", "xlink:actuate", value);
				break;
			case "xlinkArcrole":
				setValueForNamespacedAttribute(domElement, "http://www.w3.org/1999/xlink", "xlink:arcrole", value);
				break;
			case "xlinkRole":
				setValueForNamespacedAttribute(domElement, "http://www.w3.org/1999/xlink", "xlink:role", value);
				break;
			case "xlinkShow":
				setValueForNamespacedAttribute(domElement, "http://www.w3.org/1999/xlink", "xlink:show", value);
				break;
			case "xlinkTitle":
				setValueForNamespacedAttribute(domElement, "http://www.w3.org/1999/xlink", "xlink:title", value);
				break;
			case "xlinkType":
				setValueForNamespacedAttribute(domElement, "http://www.w3.org/1999/xlink", "xlink:type", value);
				break;
			case "xmlBase":
				setValueForNamespacedAttribute(domElement, "http://www.w3.org/XML/1998/namespace", "xml:base", value);
				break;
			case "xmlLang":
				setValueForNamespacedAttribute(domElement, "http://www.w3.org/XML/1998/namespace", "xml:lang", value);
				break;
			case "xmlSpace":
				setValueForNamespacedAttribute(domElement, "http://www.w3.org/XML/1998/namespace", "xml:space", value);
				break;
			case "is":
				setValueForAttribute(domElement, "is", value);
				break;
			case "innerText":
			case "textContent": return;
			default: if (!(2 < key.length) || "o" !== key[0] && "O" !== key[0] || "n" !== key[1] && "N" !== key[1]) key = aliases.get(key) || key, setValueForAttribute(domElement, key, value);
			else return;
		}
		viewTransitionMutationContext = !0;
	}
	function setPropOnCustomElement(domElement, tag, key, value, props, prevValue) {
		switch (key) {
			case "style":
				setValueForStyles(domElement, value, prevValue);
				return;
			case "dangerouslySetInnerHTML":
				if (null != value) {
					if ("object" !== typeof value || !("__html" in value)) throw Error(formatProdErrorMessage(61));
					key = value.__html;
					if (null != key) {
						if (null != props.children) throw Error(formatProdErrorMessage(60));
						(null != prevValue ? prevValue.__html : void 0) !== key && (domElement.innerHTML = key);
					}
				}
				break;
			case "children":
				if ("string" === typeof value) setTextContent(domElement, value);
				else if ("number" === typeof value || "bigint" === typeof value) setTextContent(domElement, "" + value);
				else return;
				break;
			case "onScroll":
				null != value && listenToNonDelegatedEvent("scroll", domElement);
				return;
			case "onScrollEnd":
				null != value && listenToNonDelegatedEvent("scrollend", domElement);
				return;
			case "onClick":
				null != value && (domElement.onclick = noop$1);
				return;
			case "suppressContentEditableWarning":
			case "suppressHydrationWarning":
			case "innerHTML":
			case "ref": return;
			case "innerText":
			case "textContent": return;
			default:
				if (!registrationNameDependencies.hasOwnProperty(key)) a: {
					if ("o" === key[0] && "n" === key[1] && (props = key.endsWith("Capture"), prevValue = key.slice(2, props ? key.length - 7 : void 0), tag = domElement[internalPropsKey] || null, tag = null != tag ? tag[key] : null, "function" === typeof tag && domElement.removeEventListener(prevValue, tag, props), "function" === typeof value)) {
						"function" !== typeof tag && null !== tag && (key in domElement ? domElement[key] = null : domElement.hasAttribute(key) && domElement.removeAttribute(key));
						domElement.addEventListener(prevValue, value, props);
						break a;
					}
					viewTransitionMutationContext = !0;
					key in domElement ? domElement[key] = value : !0 === value ? domElement.setAttribute(key, "") : setValueForAttribute(domElement, key, value);
				}
				return;
		}
		viewTransitionMutationContext = !0;
	}
	function setInitialProperties(domElement, tag, props) {
		switch (tag) {
			case "div":
			case "span":
			case "svg":
			case "path":
			case "a":
			case "g":
			case "p":
			case "li": break;
			case "img":
				listenToNonDelegatedEvent("error", domElement);
				listenToNonDelegatedEvent("load", domElement);
				var hasSrc = !1, hasSrcSet = !1, propKey;
				for (propKey in props) if (props.hasOwnProperty(propKey)) {
					var propValue = props[propKey];
					if (null != propValue) switch (propKey) {
						case "src":
							hasSrc = !0;
							break;
						case "srcSet":
							hasSrcSet = !0;
							break;
						case "children":
						case "dangerouslySetInnerHTML": throw Error(formatProdErrorMessage(137, tag));
						default: setProp(domElement, tag, propKey, propValue, props, null);
					}
				}
				hasSrcSet && setProp(domElement, tag, "srcSet", props.srcSet, props, null);
				hasSrc && setProp(domElement, tag, "src", props.src, props, null);
				return;
			case "input":
				listenToNonDelegatedEvent("invalid", domElement);
				var defaultValue = propKey = propValue = hasSrcSet = null, checked = null, defaultChecked = null;
				for (hasSrc in props) if (props.hasOwnProperty(hasSrc)) {
					var propValue$204 = props[hasSrc];
					if (null != propValue$204) switch (hasSrc) {
						case "name":
							hasSrcSet = propValue$204;
							break;
						case "type":
							propValue = propValue$204;
							break;
						case "checked":
							checked = propValue$204;
							break;
						case "defaultChecked":
							defaultChecked = propValue$204;
							break;
						case "value":
							propKey = propValue$204;
							break;
						case "defaultValue":
							defaultValue = propValue$204;
							break;
						case "children":
						case "dangerouslySetInnerHTML":
							if (null != propValue$204) throw Error(formatProdErrorMessage(137, tag));
							break;
						default: setProp(domElement, tag, hasSrc, propValue$204, props, null);
					}
				}
				initInput(domElement, propKey, defaultValue, checked, defaultChecked, propValue, hasSrcSet, !1);
				return;
			case "select":
				listenToNonDelegatedEvent("invalid", domElement);
				hasSrc = propValue = propKey = null;
				for (hasSrcSet in props) if (props.hasOwnProperty(hasSrcSet) && (defaultValue = props[hasSrcSet], null != defaultValue)) switch (hasSrcSet) {
					case "value":
						propKey = defaultValue;
						break;
					case "defaultValue":
						propValue = defaultValue;
						break;
					case "multiple": hasSrc = defaultValue;
					default: setProp(domElement, tag, hasSrcSet, defaultValue, props, null);
				}
				tag = propKey;
				props = propValue;
				domElement.multiple = !!hasSrc;
				null != tag ? updateOptions(domElement, !!hasSrc, tag, !1) : null != props && updateOptions(domElement, !!hasSrc, props, !0);
				return;
			case "textarea":
				listenToNonDelegatedEvent("invalid", domElement);
				propKey = hasSrcSet = hasSrc = null;
				for (propValue in props) if (props.hasOwnProperty(propValue) && (defaultValue = props[propValue], null != defaultValue)) switch (propValue) {
					case "value":
						hasSrc = defaultValue;
						break;
					case "defaultValue":
						hasSrcSet = defaultValue;
						break;
					case "children":
						propKey = defaultValue;
						break;
					case "dangerouslySetInnerHTML":
						if (null != defaultValue) throw Error(formatProdErrorMessage(91));
						break;
					default: setProp(domElement, tag, propValue, defaultValue, props, null);
				}
				initTextarea(domElement, hasSrc, hasSrcSet, propKey);
				return;
			case "option":
				for (checked in props) if (props.hasOwnProperty(checked) && (hasSrc = props[checked], null != hasSrc)) switch (checked) {
					case "selected":
						domElement.selected = hasSrc && "function" !== typeof hasSrc && "symbol" !== typeof hasSrc;
						break;
					default: setProp(domElement, tag, checked, hasSrc, props, null);
				}
				return;
			case "dialog":
				listenToNonDelegatedEvent("beforetoggle", domElement);
				listenToNonDelegatedEvent("toggle", domElement);
				listenToNonDelegatedEvent("cancel", domElement);
				listenToNonDelegatedEvent("close", domElement);
				break;
			case "iframe":
			case "object":
				listenToNonDelegatedEvent("load", domElement);
				break;
			case "video":
			case "audio":
				for (hasSrc = 0; hasSrc < mediaEventTypes.length; hasSrc++) listenToNonDelegatedEvent(mediaEventTypes[hasSrc], domElement);
				break;
			case "image":
				listenToNonDelegatedEvent("error", domElement);
				listenToNonDelegatedEvent("load", domElement);
				break;
			case "details":
				listenToNonDelegatedEvent("toggle", domElement);
				break;
			case "embed":
			case "source":
			case "link": listenToNonDelegatedEvent("error", domElement), listenToNonDelegatedEvent("load", domElement);
			case "area":
			case "base":
			case "br":
			case "col":
			case "hr":
			case "keygen":
			case "meta":
			case "param":
			case "track":
			case "wbr":
			case "menuitem":
				for (defaultChecked in props) if (props.hasOwnProperty(defaultChecked) && (hasSrc = props[defaultChecked], null != hasSrc)) switch (defaultChecked) {
					case "children":
					case "dangerouslySetInnerHTML": throw Error(formatProdErrorMessage(137, tag));
					default: setProp(domElement, tag, defaultChecked, hasSrc, props, null);
				}
				return;
			default: if (isCustomElement(tag)) {
				for (propValue$204 in props) props.hasOwnProperty(propValue$204) && (hasSrc = props[propValue$204], void 0 !== hasSrc && setPropOnCustomElement(domElement, tag, propValue$204, hasSrc, props, void 0));
				return;
			}
		}
		for (defaultValue in props) props.hasOwnProperty(defaultValue) && (hasSrc = props[defaultValue], null != hasSrc && setProp(domElement, tag, defaultValue, hasSrc, props, null));
	}
	var emptyProps = {};
	function updateProperties(domElement, tag, lastProps, nextProps) {
		switch (tag) {
			case "div":
			case "span":
			case "svg":
			case "path":
			case "a":
			case "g":
			case "p":
			case "li": break;
			case "input":
				var name = null, type = null, value = null, defaultValue = null, lastDefaultValue = null, checked = null, defaultChecked = null;
				for (propKey in lastProps) {
					var lastProp = lastProps[propKey];
					if (lastProps.hasOwnProperty(propKey) && null != lastProp) switch (propKey) {
						case "checked": break;
						case "value": break;
						case "defaultValue": lastDefaultValue = lastProp;
						default: nextProps.hasOwnProperty(propKey) || setProp(domElement, tag, propKey, null, nextProps, lastProp);
					}
				}
				for (var propKey$221 in nextProps) {
					var propKey = nextProps[propKey$221];
					lastProp = lastProps[propKey$221];
					if (nextProps.hasOwnProperty(propKey$221) && (null != propKey || null != lastProp)) switch (propKey$221) {
						case "type":
							propKey !== lastProp && (viewTransitionMutationContext = !0);
							type = propKey;
							break;
						case "name":
							propKey !== lastProp && (viewTransitionMutationContext = !0);
							name = propKey;
							break;
						case "checked":
							propKey !== lastProp && (viewTransitionMutationContext = !0);
							checked = propKey;
							break;
						case "defaultChecked":
							propKey !== lastProp && (viewTransitionMutationContext = !0);
							defaultChecked = propKey;
							break;
						case "value":
							propKey !== lastProp && (viewTransitionMutationContext = !0);
							value = propKey;
							break;
						case "defaultValue":
							propKey !== lastProp && (viewTransitionMutationContext = !0);
							defaultValue = propKey;
							break;
						case "children":
						case "dangerouslySetInnerHTML":
							if (null != propKey) throw Error(formatProdErrorMessage(137, tag));
							break;
						default: propKey !== lastProp && setProp(domElement, tag, propKey$221, propKey, nextProps, lastProp);
					}
				}
				updateInput(domElement, value, defaultValue, lastDefaultValue, checked, defaultChecked, type, name);
				return;
			case "select":
				propKey = value = defaultValue = propKey$221 = null;
				for (type in lastProps) if (lastDefaultValue = lastProps[type], lastProps.hasOwnProperty(type) && null != lastDefaultValue) switch (type) {
					case "value": break;
					case "multiple": propKey = lastDefaultValue;
					default: nextProps.hasOwnProperty(type) || setProp(domElement, tag, type, null, nextProps, lastDefaultValue);
				}
				for (name in nextProps) if (type = nextProps[name], lastDefaultValue = lastProps[name], nextProps.hasOwnProperty(name) && (null != type || null != lastDefaultValue)) switch (name) {
					case "value":
						type !== lastDefaultValue && (viewTransitionMutationContext = !0);
						propKey$221 = type;
						break;
					case "defaultValue":
						type !== lastDefaultValue && (viewTransitionMutationContext = !0);
						defaultValue = type;
						break;
					case "multiple": type !== lastDefaultValue && (viewTransitionMutationContext = !0), value = type;
					default: type !== lastDefaultValue && setProp(domElement, tag, name, type, nextProps, lastDefaultValue);
				}
				tag = defaultValue;
				lastProps = value;
				nextProps = propKey;
				null != propKey$221 ? updateOptions(domElement, !!lastProps, propKey$221, !1) : !!nextProps !== !!lastProps && (null != tag ? updateOptions(domElement, !!lastProps, tag, !0) : updateOptions(domElement, !!lastProps, lastProps ? [] : "", !1));
				return;
			case "textarea":
				propKey = propKey$221 = null;
				for (defaultValue in lastProps) if (name = lastProps[defaultValue], lastProps.hasOwnProperty(defaultValue) && null != name && !nextProps.hasOwnProperty(defaultValue)) switch (defaultValue) {
					case "value": break;
					case "children": break;
					default: setProp(domElement, tag, defaultValue, null, nextProps, name);
				}
				for (value in nextProps) if (name = nextProps[value], type = lastProps[value], nextProps.hasOwnProperty(value) && (null != name || null != type)) switch (value) {
					case "value":
						name !== type && (viewTransitionMutationContext = !0);
						propKey$221 = name;
						break;
					case "defaultValue":
						name !== type && (viewTransitionMutationContext = !0);
						propKey = name;
						break;
					case "children": break;
					case "dangerouslySetInnerHTML":
						if (null != name) throw Error(formatProdErrorMessage(91));
						break;
					default: name !== type && setProp(domElement, tag, value, name, nextProps, type);
				}
				updateTextarea(domElement, propKey$221, propKey);
				return;
			case "option":
				for (var propKey$237 in lastProps) if (propKey$221 = lastProps[propKey$237], lastProps.hasOwnProperty(propKey$237) && null != propKey$221 && !nextProps.hasOwnProperty(propKey$237)) switch (propKey$237) {
					case "selected":
						domElement.selected = !1;
						break;
					default: setProp(domElement, tag, propKey$237, null, nextProps, propKey$221);
				}
				for (lastDefaultValue in nextProps) if (propKey$221 = nextProps[lastDefaultValue], propKey = lastProps[lastDefaultValue], nextProps.hasOwnProperty(lastDefaultValue) && propKey$221 !== propKey && (null != propKey$221 || null != propKey)) switch (lastDefaultValue) {
					case "selected":
						propKey$221 !== propKey && (viewTransitionMutationContext = !0);
						domElement.selected = propKey$221 && "function" !== typeof propKey$221 && "symbol" !== typeof propKey$221;
						break;
					default: setProp(domElement, tag, lastDefaultValue, propKey$221, nextProps, propKey);
				}
				return;
			case "img":
			case "link":
			case "area":
			case "base":
			case "br":
			case "col":
			case "embed":
			case "hr":
			case "keygen":
			case "meta":
			case "param":
			case "source":
			case "track":
			case "wbr":
			case "menuitem":
				for (var propKey$242 in lastProps) propKey$221 = lastProps[propKey$242], lastProps.hasOwnProperty(propKey$242) && null != propKey$221 && !nextProps.hasOwnProperty(propKey$242) && setProp(domElement, tag, propKey$242, null, nextProps, propKey$221);
				for (checked in nextProps) if (propKey$221 = nextProps[checked], propKey = lastProps[checked], nextProps.hasOwnProperty(checked) && propKey$221 !== propKey && (null != propKey$221 || null != propKey)) switch (checked) {
					case "children":
					case "dangerouslySetInnerHTML":
						if (null != propKey$221) throw Error(formatProdErrorMessage(137, tag));
						break;
					default: setProp(domElement, tag, checked, propKey$221, nextProps, propKey);
				}
				return;
			default: if (isCustomElement(tag)) {
				for (var propKey$247 in lastProps) propKey$221 = lastProps[propKey$247], lastProps.hasOwnProperty(propKey$247) && void 0 !== propKey$221 && !nextProps.hasOwnProperty(propKey$247) && setPropOnCustomElement(domElement, tag, propKey$247, void 0, nextProps, propKey$221);
				for (defaultChecked in nextProps) propKey$221 = nextProps[defaultChecked], propKey = lastProps[defaultChecked], !nextProps.hasOwnProperty(defaultChecked) || propKey$221 === propKey || void 0 === propKey$221 && void 0 === propKey || setPropOnCustomElement(domElement, tag, defaultChecked, propKey$221, nextProps, propKey);
				return;
			}
		}
		for (var propKey$252 in lastProps) propKey$221 = lastProps[propKey$252], lastProps.hasOwnProperty(propKey$252) && null != propKey$221 && !nextProps.hasOwnProperty(propKey$252) && setProp(domElement, tag, propKey$252, null, nextProps, propKey$221);
		for (lastProp in nextProps) propKey$221 = nextProps[lastProp], propKey = lastProps[lastProp], !nextProps.hasOwnProperty(lastProp) || propKey$221 === propKey || null == propKey$221 && null == propKey || setProp(domElement, tag, lastProp, propKey$221, nextProps, propKey);
	}
	function isLikelyStaticResource(initiatorType) {
		switch (initiatorType) {
			case "css":
			case "script":
			case "font":
			case "img":
			case "image":
			case "input":
			case "link": return !0;
			default: return !1;
		}
	}
	function estimateBandwidth() {
		if ("function" === typeof performance.getEntriesByType) {
			for (var count = 0, bits = 0, resourceEntries = performance.getEntriesByType("resource"), i = 0; i < resourceEntries.length; i++) {
				var entry = resourceEntries[i], transferSize = entry.transferSize, initiatorType = entry.initiatorType, duration = entry.duration;
				if (transferSize && duration && isLikelyStaticResource(initiatorType)) {
					initiatorType = 0;
					duration = entry.responseEnd;
					for (i += 1; i < resourceEntries.length; i++) {
						var overlapEntry = resourceEntries[i], overlapStartTime = overlapEntry.startTime;
						if (overlapStartTime > duration) break;
						var overlapTransferSize = overlapEntry.transferSize, overlapInitiatorType = overlapEntry.initiatorType;
						overlapTransferSize && isLikelyStaticResource(overlapInitiatorType) && (overlapEntry = overlapEntry.responseEnd, initiatorType += overlapTransferSize * (overlapEntry < duration ? 1 : (duration - overlapStartTime) / (overlapEntry - overlapStartTime)));
					}
					--i;
					bits += 8 * (transferSize + initiatorType) / (entry.duration / 1e3);
					count++;
					if (10 < count) break;
				}
			}
			if (0 < count) return bits / count / 1e6;
		}
		return navigator.connection && (count = navigator.connection.downlink, "number" === typeof count) ? count : 5;
	}
	var eventsEnabled = null;
	var selectionInformation = null;
	function getOwnerDocumentFromRootContainer(rootContainerElement) {
		return 9 === rootContainerElement.nodeType ? rootContainerElement : rootContainerElement.ownerDocument;
	}
	function getOwnHostContext(namespaceURI) {
		switch (namespaceURI) {
			case "http://www.w3.org/2000/svg": return 1;
			case "http://www.w3.org/1998/Math/MathML": return 2;
			default: return 0;
		}
	}
	function getChildHostContextProd(parentNamespace, type) {
		if (0 === parentNamespace) switch (type) {
			case "svg": return 1;
			case "math": return 2;
			default: return 0;
		}
		return 1 === parentNamespace && "foreignObject" === type ? 0 : parentNamespace;
	}
	function createHoistableInstance(type, props, rootContainerInstance, internalInstanceHandle) {
		rootContainerInstance = getOwnerDocumentFromRootContainer(rootContainerInstance).createElement(type);
		rootContainerInstance[internalInstanceKey] = internalInstanceHandle;
		rootContainerInstance[internalPropsKey] = props;
		setInitialProperties(rootContainerInstance, type, props);
		markNodeAsHoistable(rootContainerInstance);
		return rootContainerInstance;
	}
	function shouldSetTextContent(type, props) {
		return "textarea" === type || "noscript" === type || "string" === typeof props.children || "number" === typeof props.children || "bigint" === typeof props.children || "object" === typeof props.dangerouslySetInnerHTML && null !== props.dangerouslySetInnerHTML && null != props.dangerouslySetInnerHTML.__html;
	}
	var currentPopstateTransitionEvent = null;
	function shouldAttemptEagerTransition() {
		var event = window.event;
		if (event && "popstate" === event.type) {
			if (event === currentPopstateTransitionEvent) return !1;
			currentPopstateTransitionEvent = event;
			return !0;
		}
		currentPopstateTransitionEvent = null;
		return !1;
	}
	var scheduleTimeout = "function" === typeof setTimeout ? setTimeout : void 0;
	var cancelTimeout = "function" === typeof clearTimeout ? clearTimeout : void 0;
	var localPromise = "function" === typeof Promise ? Promise : void 0;
	var localRequestAnimationFrame = "function" === typeof requestAnimationFrame ? requestAnimationFrame : scheduleTimeout;
	var scheduleMicrotask = "function" === typeof queueMicrotask ? queueMicrotask : "undefined" !== typeof localPromise ? function(callback) {
		return localPromise.resolve(null).then(callback).catch(handleErrorInNextTick);
	} : scheduleTimeout;
	function handleErrorInNextTick(error) {
		setTimeout(function() {
			throw error;
		});
	}
	function isSingletonScope(type) {
		return "head" === type;
	}
	function clearHydrationBoundary(parentInstance, hydrationInstance) {
		var node = hydrationInstance, depth = 0;
		do {
			var nextNode = node.nextSibling;
			parentInstance.removeChild(node);
			if (nextNode && 8 === nextNode.nodeType) if (node = nextNode.data, "/$" === node || "/&" === node) {
				if (0 === depth) {
					parentInstance.removeChild(nextNode);
					retryIfBlockedOn(hydrationInstance);
					return;
				}
				depth--;
			} else if ("$" === node || "$?" === node || "$~" === node || "$!" === node || "&" === node) depth++;
			else if ("html" === node) clearSingletonPreambleContribution(parentInstance.ownerDocument.documentElement);
			else if ("head" === node) {
				node = parentInstance.ownerDocument.head;
				clearSingletonPreambleContribution(node);
				for (var node$jscomp$0 = node.firstChild; node$jscomp$0;) {
					var nextNode$jscomp$0 = node$jscomp$0.nextSibling, nodeName = node$jscomp$0.nodeName;
					node$jscomp$0[internalHoistableMarker] || "SCRIPT" === nodeName || "STYLE" === nodeName || "LINK" === nodeName && "stylesheet" === node$jscomp$0.rel.toLowerCase() || node.removeChild(node$jscomp$0);
					node$jscomp$0 = nextNode$jscomp$0;
				}
			} else "body" === node && clearSingletonPreambleContribution(parentInstance.ownerDocument.body);
			node = nextNode;
		} while (node);
		retryIfBlockedOn(hydrationInstance);
	}
	function hideOrUnhideDehydratedBoundary(suspenseInstance, isHidden) {
		var node = suspenseInstance;
		suspenseInstance = 0;
		do {
			var nextNode = node.nextSibling;
			1 === node.nodeType ? isHidden ? (node._stashedDisplay = node.style.display, node.style.display = "none") : (node.style.display = node._stashedDisplay || "", "" === node.getAttribute("style") && node.removeAttribute("style")) : 3 === node.nodeType && (isHidden ? (node._stashedText = node.nodeValue, node.nodeValue = "") : node.nodeValue = node._stashedText || "");
			if (nextNode && 8 === nextNode.nodeType) if (node = nextNode.data, "/$" === node) if (0 === suspenseInstance) break;
			else suspenseInstance--;
			else "$" !== node && "$?" !== node && "$~" !== node && "$!" !== node || suspenseInstance++;
			node = nextNode;
		} while (node);
	}
	function applyViewTransitionName(instance, name, className) {
		name = CSS.escape(name) !== name ? "r-" + btoa(name).replace(/=/g, "") : name;
		instance.style.viewTransitionName = name;
		null != className && (instance.style.viewTransitionClass = className);
		className = getComputedStyle(instance);
		if ("inline" === className.display) {
			name = instance.getClientRects();
			if (1 === name.length) var JSCompiler_inline_result = 1;
			else for (var i = JSCompiler_inline_result = 0; i < name.length; i++) {
				var rect = name[i];
				0 < rect.width && 0 < rect.height && JSCompiler_inline_result++;
			}
			1 === JSCompiler_inline_result && (instance = instance.style, instance.display = 1 === name.length ? "inline-block" : "block", instance.marginTop = "-" + className.paddingTop, instance.marginBottom = "-" + className.paddingBottom);
		}
	}
	function restoreViewTransitionName(instance, props) {
		instance = instance.style;
		props = props.style;
		var viewTransitionName = null != props ? props.hasOwnProperty("viewTransitionName") ? props.viewTransitionName : props.hasOwnProperty("view-transition-name") ? props["view-transition-name"] : null : null;
		instance.viewTransitionName = null == viewTransitionName || "boolean" === typeof viewTransitionName ? "" : ("" + viewTransitionName).trim();
		viewTransitionName = null != props ? props.hasOwnProperty("viewTransitionClass") ? props.viewTransitionClass : props.hasOwnProperty("view-transition-class") ? props["view-transition-class"] : null : null;
		instance.viewTransitionClass = null == viewTransitionName || "boolean" === typeof viewTransitionName ? "" : ("" + viewTransitionName).trim();
		"inline-block" === instance.display && (null == props ? instance.display = instance.margin = "" : (viewTransitionName = props.display, instance.display = null == viewTransitionName || "boolean" === typeof viewTransitionName ? "" : viewTransitionName, viewTransitionName = props.margin, null != viewTransitionName ? instance.margin = viewTransitionName : (viewTransitionName = props.hasOwnProperty("marginTop") ? props.marginTop : props["margin-top"], instance.marginTop = null == viewTransitionName || "boolean" === typeof viewTransitionName ? "" : viewTransitionName, props = props.hasOwnProperty("marginBottom") ? props.marginBottom : props["margin-bottom"], instance.marginBottom = null == props || "boolean" === typeof props ? "" : props)));
	}
	function createMeasurement(rect, computedStyle, element) {
		element = element.ownerDocument.defaultView;
		return {
			rect,
			abs: "absolute" === computedStyle.position || "fixed" === computedStyle.position,
			clip: "none" !== computedStyle.clipPath || "visible" !== computedStyle.overflow || "none" !== computedStyle.filter || "none" !== computedStyle.mask || "none" !== computedStyle.mask || "0px" !== computedStyle.borderRadius,
			view: 0 <= rect.bottom && 0 <= rect.right && rect.top <= element.innerHeight && rect.left <= element.innerWidth
		};
	}
	function measureInstance(instance) {
		return createMeasurement(instance.getBoundingClientRect(), getComputedStyle(instance), instance);
	}
	function measureClonedInstance(instance) {
		var measuredRect = instance.getBoundingClientRect();
		measuredRect = new DOMRect(measuredRect.x + 2e4, measuredRect.y + 2e4, measuredRect.width, measuredRect.height);
		var computedStyle = getComputedStyle(instance);
		return createMeasurement(measuredRect, computedStyle, instance);
	}
	function forceLayout(ownerDocument) {
		return ownerDocument.documentElement.clientHeight;
	}
	function waitForImageToLoad(resolve) {
		this.addEventListener("load", resolve);
		this.addEventListener("error", resolve);
	}
	function startViewTransition(suspendedState, rootContainer, transitionTypes, mutationCallback, layoutCallback, afterMutationCallback, spawnedWorkCallback, passiveCallback, errorCallback) {
		var ownerDocument = 9 === rootContainer.nodeType ? rootContainer : rootContainer.ownerDocument;
		try {
			var transition = ownerDocument.startViewTransition({
				update: function() {
					var ownerWindow = ownerDocument.defaultView, pendingNavigation = ownerWindow.navigation && ownerWindow.navigation.transition, previousFontLoadingStatus = ownerDocument.fonts.status;
					mutationCallback();
					var blockingPromises = [];
					"loaded" === previousFontLoadingStatus && (forceLayout(ownerDocument), "loading" === ownerDocument.fonts.status && blockingPromises.push(ownerDocument.fonts.ready));
					previousFontLoadingStatus = blockingPromises.length;
					if (null !== suspendedState) for (var suspenseyImages = suspendedState.suspenseyImages, imgBytes = 0, i = 0; i < suspenseyImages.length; i++) {
						var suspenseyImage = suspenseyImages[i];
						if (!suspenseyImage.complete) {
							var rect = suspenseyImage.getBoundingClientRect();
							if (0 < rect.bottom && 0 < rect.right && rect.top < ownerWindow.innerHeight && rect.left < ownerWindow.innerWidth) {
								imgBytes += estimateImageBytes(suspenseyImage);
								if (imgBytes > estimatedBytesWithinLimit) {
									blockingPromises.length = previousFontLoadingStatus;
									break;
								}
								suspenseyImage = new Promise(waitForImageToLoad.bind(suspenseyImage));
								blockingPromises.push(suspenseyImage);
							}
						}
					}
					if (0 < blockingPromises.length) return ownerWindow = Promise.race([Promise.all(blockingPromises), new Promise(function(resolve) {
						return setTimeout(resolve, 500);
					})]).then(layoutCallback, layoutCallback), (pendingNavigation ? Promise.allSettled([pendingNavigation.finished, ownerWindow]) : ownerWindow).then(afterMutationCallback, afterMutationCallback);
					layoutCallback();
					if (pendingNavigation) return pendingNavigation.finished.then(afterMutationCallback, afterMutationCallback);
					afterMutationCallback();
				},
				types: transitionTypes
			});
			ownerDocument.__reactViewTransition = transition;
			var viewTransitionAnimations = [];
			transition.ready.then(function() {
				for (var animations = ownerDocument.documentElement.getAnimations({ subtree: !0 }), i = 0; i < animations.length; i++) {
					var animation = animations[i], effect = animation.effect, pseudoElement = effect.pseudoElement;
					if (null != pseudoElement && pseudoElement.startsWith("::view-transition")) {
						viewTransitionAnimations.push(animation);
						animation = effect.getKeyframes();
						for (var height = pseudoElement = void 0, unchangedDimensions = !0, j = 0; j < animation.length; j++) {
							var keyframe = animation[j], w = keyframe.width;
							if (void 0 === pseudoElement) pseudoElement = w;
							else if (pseudoElement !== w) {
								unchangedDimensions = !1;
								break;
							}
							w = keyframe.height;
							if (void 0 === height) height = w;
							else if (height !== w) {
								unchangedDimensions = !1;
								break;
							}
							delete keyframe.width;
							delete keyframe.height;
							"none" === keyframe.transform && delete keyframe.transform;
						}
						unchangedDimensions && void 0 !== pseudoElement && void 0 !== height && (effect.setKeyframes(animation), unchangedDimensions = getComputedStyle(effect.target, effect.pseudoElement), unchangedDimensions.width !== pseudoElement || unchangedDimensions.height !== height) && (unchangedDimensions = animation[0], unchangedDimensions.width = pseudoElement, unchangedDimensions.height = height, unchangedDimensions = animation[animation.length - 1], unchangedDimensions.width = pseudoElement, unchangedDimensions.height = height, effect.setKeyframes(animation));
					}
				}
				spawnedWorkCallback();
			}, function(error) {
				ownerDocument.__reactViewTransition === transition && (ownerDocument.__reactViewTransition = null);
				try {
					if ("object" === typeof error && null !== error) switch (error.name) {
						case "InvalidStateError": if ("View transition was skipped because document visibility state is hidden." === error.message || "Skipping view transition because document visibility state has become hidden." === error.message || "Skipping view transition because viewport size changed." === error.message || "Transition was aborted because of invalid state" === error.message) error = null;
					}
					null !== error && errorCallback(error);
				} finally {
					mutationCallback(), layoutCallback(), spawnedWorkCallback();
				}
			});
			transition.finished.finally(function() {
				for (var i = 0; i < viewTransitionAnimations.length; i++) viewTransitionAnimations[i].cancel();
				ownerDocument.__reactViewTransition === transition && (ownerDocument.__reactViewTransition = null);
				passiveCallback();
			});
			return transition;
		} catch (x) {
			return mutationCallback(), layoutCallback(), spawnedWorkCallback(), null;
		}
	}
	function ViewTransitionPseudoElement(pseudo, name) {
		this._scope = document.documentElement;
		this._selector = "::view-transition-" + pseudo + "(" + name + ")";
	}
	ViewTransitionPseudoElement.prototype.animate = function(keyframes, options) {
		options = "number" === typeof options ? { duration: options } : assign({}, options);
		options.pseudoElement = this._selector;
		return this._scope.animate(keyframes, options);
	};
	ViewTransitionPseudoElement.prototype.getAnimations = function() {
		for (var scope = this._scope, selector = this._selector, animations = scope.getAnimations({ subtree: !0 }), result = [], i = 0; i < animations.length; i++) {
			var effect = animations[i].effect;
			null !== effect && effect.target === scope && effect.pseudoElement === selector && result.push(animations[i]);
		}
		return result;
	};
	ViewTransitionPseudoElement.prototype.getComputedStyle = function() {
		return getComputedStyle(this._scope, this._selector);
	};
	function createViewTransitionInstance(name) {
		return {
			name,
			group: new ViewTransitionPseudoElement("group", name),
			imagePair: new ViewTransitionPseudoElement("image-pair", name),
			old: new ViewTransitionPseudoElement("old", name),
			new: new ViewTransitionPseudoElement("new", name)
		};
	}
	function FragmentInstance(fragmentFiber) {
		this._fragmentFiber = fragmentFiber;
		this._observers = this._eventListeners = null;
	}
	FragmentInstance.prototype.addEventListener = function(type, listener, optionsOrUseCapture) {
		var signal = null, cleanup = null;
		if (null != optionsOrUseCapture && "boolean" !== typeof optionsOrUseCapture && (signal = optionsOrUseCapture.signal || null, null !== signal && signal.aborted)) return;
		null === this._eventListeners && (this._eventListeners = []);
		var listeners = this._eventListeners;
		if (-1 === indexOfEventListener(listeners, type, listener, optionsOrUseCapture)) {
			var fragmentInstance = this, attachedListener = listener;
			null != optionsOrUseCapture && "boolean" !== typeof optionsOrUseCapture && !0 === optionsOrUseCapture.once && (attachedListener = function(event) {
				fragmentInstance.removeEventListener(type, listener, optionsOrUseCapture);
				"function" === typeof listener ? listener.call(this, event) : listener.handleEvent(event);
			});
			null !== signal && (cleanup = fragmentInstance.removeEventListener.bind(fragmentInstance, type, listener, optionsOrUseCapture), signal.addEventListener("abort", cleanup, { once: !0 }), cleanup = signal.removeEventListener.bind(signal, "abort", cleanup));
			signal = getAttachOptions(optionsOrUseCapture);
			listeners.push({
				type,
				listener,
				optionsOrUseCapture,
				attachedListener,
				cleanup
			});
			traverseVisibleInstancesAndTextInstances(this._fragmentFiber.child, !1, addEventListenerToChild, type, attachedListener, signal);
		}
		this._eventListeners = listeners;
	};
	function addEventListenerToChild(child, type, listener, optionsOrUseCapture) {
		getInstanceFromHostFiber(child).addEventListener(type, listener, optionsOrUseCapture);
		return !1;
	}
	FragmentInstance.prototype.removeEventListener = function(type, listener, optionsOrUseCapture) {
		var listeners = this._eventListeners;
		if (null !== listeners && (listener = indexOfEventListener(listeners, type, listener, optionsOrUseCapture), -1 !== listener)) {
			var _listeners$index = listeners[listener];
			optionsOrUseCapture = _listeners$index.attachedListener;
			var cleanup = _listeners$index.cleanup;
			_listeners$index = getAttachOptions(_listeners$index.optionsOrUseCapture);
			traverseVisibleInstancesAndTextInstances(this._fragmentFiber.child, !1, removeEventListenerFromChild, type, optionsOrUseCapture, _listeners$index);
			listeners.splice(listener, 1);
			null !== cleanup && cleanup();
		}
	};
	function removeEventListenerFromChild(child, type, listener, optionsOrUseCapture) {
		getInstanceFromHostFiber(child).removeEventListener(type, listener, optionsOrUseCapture);
		return !1;
	}
	function getAttachOptions(opts) {
		return null != opts && "boolean" !== typeof opts && (!0 === opts.once || opts.signal instanceof AbortSignal) ? {
			capture: opts.capture,
			passive: opts.passive
		} : opts;
	}
	function normalizeListenerOptions(opts) {
		return null == opts ? "c=0" : "boolean" === typeof opts ? "c=" + (opts ? "1" : "0") : "c=" + (opts.capture ? "1" : "0");
	}
	function indexOfEventListener(eventListeners, type, listener, optionsOrUseCapture) {
		if (0 === eventListeners.length) return -1;
		optionsOrUseCapture = normalizeListenerOptions(optionsOrUseCapture);
		for (var i = 0; i < eventListeners.length; i++) {
			var item = eventListeners[i];
			if (item.type === type && item.listener === listener && normalizeListenerOptions(item.optionsOrUseCapture) === optionsOrUseCapture) return i;
		}
		return -1;
	}
	FragmentInstance.prototype.dispatchEvent = function(event) {
		var parentHostFiber = getFragmentParentInstanceOrContainerFiber(this._fragmentFiber);
		if (null === parentHostFiber) return !0;
		parentHostFiber = getInstanceFromHostFiber(parentHostFiber);
		var eventListeners = this._eventListeners;
		if (null !== eventListeners && 0 < eventListeners.length || !event.bubbles) {
			var temp = 9 === parentHostFiber.nodeType ? parentHostFiber.createComment("") : document.createTextNode("");
			if (eventListeners) for (var i = 0; i < eventListeners.length; i++) {
				var _eventListeners$i = eventListeners[i];
				temp.addEventListener(_eventListeners$i.type, _eventListeners$i.attachedListener, getAttachOptions(_eventListeners$i.optionsOrUseCapture));
			}
			parentHostFiber.appendChild(temp);
			event = temp.dispatchEvent(event);
			if (eventListeners) for (i = 0; i < eventListeners.length; i++) _eventListeners$i = eventListeners[i], temp.removeEventListener(_eventListeners$i.type, _eventListeners$i.attachedListener, getAttachOptions(_eventListeners$i.optionsOrUseCapture));
			parentHostFiber.removeChild(temp);
			return event;
		}
		return parentHostFiber.dispatchEvent(event);
	};
	FragmentInstance.prototype.focus = function(focusOptions) {
		traverseVisibleInstancesAndTextInstances(this._fragmentFiber.child, !0, setFocusOnFiberIfFocusable, focusOptions, void 0, void 0);
	};
	function setFocusOnFiberIfFocusable(fiber, focusOptions) {
		if (6 === fiber.tag) return !1;
		fiber = getInstanceFromHostFiber(fiber);
		return setFocusIfFocusable(fiber, focusOptions);
	}
	FragmentInstance.prototype.focusLast = function(focusOptions) {
		var children = [];
		traverseVisibleInstancesAndTextInstances(this._fragmentFiber.child, !0, collectChildren, children, void 0, void 0);
		for (var i = children.length - 1; 0 <= i && !setFocusOnFiberIfFocusable(children[i], focusOptions); i--);
	};
	function collectChildren(child, collection) {
		collection.push(child);
		return !1;
	}
	FragmentInstance.prototype.blur = function() {
		var parentHostFiber = getFragmentParentInstanceOrContainerFiber(this._fragmentFiber);
		null !== parentHostFiber && (parentHostFiber = getInstanceFromHostFiber(parentHostFiber), parentHostFiber = getOwnerDocumentFromRootContainer(parentHostFiber).activeElement, null !== parentHostFiber && traverseVisibleInstancesAndTextInstances(this._fragmentFiber.child, !1, blurActiveElementWithinFragment, parentHostFiber, void 0, void 0));
	};
	function blurActiveElementWithinFragment(child, activeElement) {
		if (6 === child.tag) return !1;
		child = getInstanceFromHostFiber(child);
		return child === activeElement || child.contains(activeElement) ? (activeElement.blur(), !0) : !1;
	}
	FragmentInstance.prototype.observeUsing = function(observer) {
		null === this._observers && (this._observers = /* @__PURE__ */ new Set());
		this._observers.add(observer);
		traverseVisibleInstancesAndTextInstances(this._fragmentFiber.child, !1, observeChild, observer, void 0, void 0);
	};
	function observeChild(child, observer) {
		if (6 === child.tag) return !1;
		child = getInstanceFromHostFiber(child);
		observer.observe(child);
		return !1;
	}
	FragmentInstance.prototype.unobserveUsing = function(observer) {
		var observers = this._observers;
		if (null !== observers && observers.has(observer)) {
			observers.delete(observer);
			traverseVisibleInstancesAndTextInstances(this._fragmentFiber.child, !1, unobserveChild, observer, void 0, void 0);
			for (var i = observers = 0; i < pendingIntersectionUnobserves.length; i++) {
				var pending = pendingIntersectionUnobserves[i];
				pending.fragmentInstance === this && pending.observer === observer ? observer.unobserve(pending.instance) : pendingIntersectionUnobserves[observers++] = pending;
			}
			pendingIntersectionUnobserves.length = observers;
		}
	};
	function unobserveChild(child, observer) {
		if (6 === child.tag) return !1;
		child = getInstanceFromHostFiber(child);
		observer.unobserve(child);
		return !1;
	}
	var pendingIntersectionUnobserves = [];
	var intersectionUnobserveScheduled = !1;
	function schedulePendingIntersectionUnobserve(fragmentInstance, observer, instance) {
		pendingIntersectionUnobserves.push({
			fragmentInstance,
			observer,
			instance
		});
		intersectionUnobserveScheduled || (intersectionUnobserveScheduled = !0, requestPostPaintCallback(function() {
			intersectionUnobserveScheduled = !1;
			var pending = pendingIntersectionUnobserves;
			pendingIntersectionUnobserves = [];
			for (var i = 0; i < pending.length; i++) {
				var item = pending[i];
				item.observer.unobserve(item.instance);
			}
		}));
	}
	FragmentInstance.prototype.getClientRects = function() {
		var rects = [];
		traverseVisibleInstancesAndTextInstances(this._fragmentFiber.child, !1, collectClientRects, rects, void 0, void 0);
		return rects;
	};
	function collectClientRects(child, rects) {
		if (6 === child.tag) {
			child = child.stateNode;
			var range = child.ownerDocument.createRange();
			range.selectNodeContents(child);
			rects.push.apply(rects, range.getClientRects());
		} else child = getInstanceFromHostFiber(child), rects.push.apply(rects, child.getClientRects());
		return !1;
	}
	FragmentInstance.prototype.getRootNode = function(getRootNodeOptions) {
		var parentHostFiber = getFragmentParentInstanceOrContainerFiber(this._fragmentFiber);
		return null === parentHostFiber ? this : getInstanceFromHostFiber(parentHostFiber).getRootNode(getRootNodeOptions);
	};
	FragmentInstance.prototype.compareDocumentPosition = function(otherNode) {
		var parentHostFiber = getFragmentParentInstanceOrContainerFiber(this._fragmentFiber);
		if (null === parentHostFiber) return Node.DOCUMENT_POSITION_DISCONNECTED;
		var children = [];
		traverseVisibleInstancesAndTextInstances(this._fragmentFiber.child, !1, collectChildren, children, void 0, void 0);
		var parentHostInstance = getInstanceFromHostFiber(parentHostFiber);
		if (0 === children.length) {
			children = parentHostInstance;
			if (fiberIsPortaledIntoHost(this._fragmentFiber)) {
				a: {
					for (parentHostFiber = this._fragmentFiber.return; null !== parentHostFiber;) {
						if (4 === parentHostFiber.tag) {
							parentHostFiber = parentHostFiber.stateNode.containerInfo;
							break a;
						}
						if (3 === parentHostFiber.tag || 5 === parentHostFiber.tag || 27 === parentHostFiber.tag) break;
						parentHostFiber = parentHostFiber.return;
					}
					parentHostFiber = null;
				}
				null != parentHostFiber && (children = parentHostFiber);
			}
			parentHostFiber = this._fragmentFiber;
			var result = parentHostInstance = children.compareDocumentPosition(otherNode);
			children === otherNode ? result = Node.DOCUMENT_POSITION_CONTAINS : parentHostInstance & Node.DOCUMENT_POSITION_CONTAINED_BY && (children = getFragmentInstanceOrTextInstanceSiblings(parentHostFiber)[1], null === children ? result = Node.DOCUMENT_POSITION_PRECEDING : (otherNode = getInstanceFromHostFiber(children).compareDocumentPosition(otherNode), result = 0 === otherNode || otherNode & Node.DOCUMENT_POSITION_FOLLOWING ? Node.DOCUMENT_POSITION_FOLLOWING : Node.DOCUMENT_POSITION_PRECEDING));
			return result |= Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC;
		}
		parentHostFiber = getInstanceFromHostFiber(children[0]);
		result = getInstanceFromHostFiber(children[children.length - 1]);
		var parentHostInstanceFromDOM = fiberIsPortaledIntoHost(this._fragmentFiber) ? parentHostFiber.parentElement : parentHostInstance;
		if (null == parentHostInstanceFromDOM) return Node.DOCUMENT_POSITION_DISCONNECTED;
		parentHostInstance = parentHostInstanceFromDOM.compareDocumentPosition(parentHostFiber) & Node.DOCUMENT_POSITION_CONTAINED_BY;
		parentHostInstanceFromDOM = parentHostInstanceFromDOM.compareDocumentPosition(result) & Node.DOCUMENT_POSITION_CONTAINED_BY;
		var firstResult = parentHostFiber.compareDocumentPosition(otherNode), lastResult = result.compareDocumentPosition(otherNode), otherNodeIsWithinFirstOrLastChild = firstResult & Node.DOCUMENT_POSITION_CONTAINED_BY || lastResult & Node.DOCUMENT_POSITION_CONTAINED_BY;
		lastResult = parentHostInstance && parentHostInstanceFromDOM && firstResult & Node.DOCUMENT_POSITION_FOLLOWING && lastResult & Node.DOCUMENT_POSITION_PRECEDING;
		parentHostFiber = parentHostInstance && parentHostFiber === otherNode || parentHostInstanceFromDOM && result === otherNode || otherNodeIsWithinFirstOrLastChild || lastResult ? Node.DOCUMENT_POSITION_CONTAINED_BY : !parentHostInstance && parentHostFiber === otherNode || !parentHostInstanceFromDOM && result === otherNode ? Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC : firstResult;
		return parentHostFiber & Node.DOCUMENT_POSITION_DISCONNECTED || parentHostFiber & Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC || validateDocumentPositionWithFiberTree(parentHostFiber, this._fragmentFiber, children[0], children[children.length - 1], otherNode) ? parentHostFiber : Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC;
	};
	function validateDocumentPositionWithFiberTree(documentPosition, fragmentFiber, precedingBoundaryFiber, followingBoundaryFiber, otherNode) {
		var otherFiber = getClosestInstanceFromNode(otherNode);
		if (documentPosition & Node.DOCUMENT_POSITION_CONTAINED_BY) {
			if (precedingBoundaryFiber = !!otherFiber) a: {
				for (; null !== otherFiber;) {
					if (7 === otherFiber.tag && (otherFiber === fragmentFiber || otherFiber.alternate === fragmentFiber)) {
						precedingBoundaryFiber = !0;
						break a;
					}
					otherFiber = otherFiber.return;
				}
				precedingBoundaryFiber = !1;
			}
			return precedingBoundaryFiber;
		}
		if (documentPosition & Node.DOCUMENT_POSITION_CONTAINS) {
			if (null === otherFiber) return otherFiber = otherNode.ownerDocument, otherNode === otherFiber || otherNode === otherFiber.documentElement || otherNode === otherFiber.body;
			a: {
				otherFiber = fragmentFiber;
				for (fragmentFiber = getFragmentParentInstanceOrContainerFiber(fragmentFiber); null !== otherFiber;) {
					if (!(5 !== otherFiber.tag && 3 !== otherFiber.tag && 27 !== otherFiber.tag || otherFiber !== fragmentFiber && otherFiber.alternate !== fragmentFiber)) {
						otherFiber = !0;
						break a;
					}
					otherFiber = otherFiber.return;
				}
				otherFiber = !1;
			}
			return otherFiber;
		}
		return documentPosition & Node.DOCUMENT_POSITION_PRECEDING ? ((fragmentFiber = !!otherFiber) && !(fragmentFiber = otherFiber === precedingBoundaryFiber) && (fragmentFiber = getLowestCommonAncestor(precedingBoundaryFiber, otherFiber, getParentForFragmentAncestors), null === fragmentFiber ? fragmentFiber = !1 : (traverseVisibleInstancesAndTextInstances(fragmentFiber, !0, isFiberPrecedingCheck, otherFiber, precedingBoundaryFiber), otherFiber = searchTarget, searchTarget = null, fragmentFiber = null !== otherFiber)), fragmentFiber) : documentPosition & Node.DOCUMENT_POSITION_FOLLOWING ? ((fragmentFiber = !!otherFiber) && !(fragmentFiber = otherFiber === followingBoundaryFiber) && (fragmentFiber = getLowestCommonAncestor(followingBoundaryFiber, otherFiber, getParentForFragmentAncestors), null === fragmentFiber ? fragmentFiber = !1 : (traverseVisibleInstancesAndTextInstances(fragmentFiber, !0, isFiberFollowingCheck, otherFiber, followingBoundaryFiber), otherFiber = searchTarget, searchBoundary = searchTarget = null, fragmentFiber = null !== otherFiber)), fragmentFiber) : !1;
	}
	function scrollTextNodeIntoView(textNode, resolvedAlignToTop) {
		var range = textNode.ownerDocument.createRange();
		range.selectNodeContents(textNode);
		textNode = range.getBoundingClientRect();
		window.scrollTo(window.scrollX + textNode.left, resolvedAlignToTop ? window.scrollY + textNode.top : window.scrollY + textNode.bottom - window.innerHeight);
	}
	FragmentInstance.prototype.scrollIntoView = function(alignToTop) {
		if ("object" === typeof alignToTop) throw Error(formatProdErrorMessage(566));
		var children = [];
		traverseVisibleInstancesAndTextInstances(this._fragmentFiber.child, !1, collectChildren, children, void 0, void 0);
		var resolvedAlignToTop = !1 !== alignToTop;
		if (0 === children.length) {
			var hostSiblings = getFragmentInstanceOrTextInstanceSiblings(this._fragmentFiber);
			hostSiblings = resolvedAlignToTop ? hostSiblings[1] || hostSiblings[0] || getFragmentParentInstanceOrContainerFiber(this._fragmentFiber) : hostSiblings[0] || hostSiblings[1];
			if (null === hostSiblings) return;
			if (6 === hostSiblings.tag) {
				alignToTop = getInstanceFromHostFiber(hostSiblings);
				scrollTextNodeIntoView(alignToTop, resolvedAlignToTop);
				return;
			}
			hostSiblings = getInstanceFromHostFiber(hostSiblings);
			if (9 !== hostSiblings.nodeType) {
				if (11 === hostSiblings.nodeType) {
					resolvedAlignToTop = "host" in hostSiblings ? hostSiblings.host : null;
					null !== resolvedAlignToTop && resolvedAlignToTop.scrollIntoView(alignToTop);
					return;
				}
				hostSiblings.scrollIntoView(alignToTop);
			}
		}
		for (hostSiblings = resolvedAlignToTop ? children.length - 1 : 0; hostSiblings !== (resolvedAlignToTop ? -1 : children.length);) {
			var child = children[hostSiblings];
			6 === child.tag ? (child = getInstanceFromHostFiber(child), scrollTextNodeIntoView(child, resolvedAlignToTop)) : getInstanceFromHostFiber(child).scrollIntoView(alignToTop);
			hostSiblings += resolvedAlignToTop ? -1 : 1;
		}
	};
	function addFragmentHandleToFiber(child, fragmentInstance) {
		child = getInstanceFromHostFiber(child);
		addFragmentHandleToInstance(child, fragmentInstance);
		return !1;
	}
	function addFragmentHandleToInstance(instance, fragmentInstance) {
		instance.reactFragments ??= /* @__PURE__ */ new Set();
		instance.reactFragments.add(fragmentInstance);
	}
	function commitNewChildToFragmentInstance(childInstance, fragmentInstance) {
		var eventListeners = fragmentInstance._eventListeners;
		if (null !== eventListeners) for (var i$jscomp$0 = 0; i$jscomp$0 < eventListeners.length; i$jscomp$0++) {
			var _eventListeners$i3 = eventListeners[i$jscomp$0];
			childInstance.addEventListener(_eventListeners$i3.type, _eventListeners$i3.attachedListener, getAttachOptions(_eventListeners$i3.optionsOrUseCapture));
		}
		3 !== childInstance.nodeType && (eventListeners = fragmentInstance._observers, null !== eventListeners && eventListeners.forEach(function(observer) {
			for (var writeIdx = 0, i = 0; i < pendingIntersectionUnobserves.length; i++) {
				var pending = pendingIntersectionUnobserves[i];
				if (pending.fragmentInstance !== fragmentInstance || pending.observer !== observer || pending.instance !== childInstance) pendingIntersectionUnobserves[writeIdx++] = pending;
			}
			pendingIntersectionUnobserves.length = writeIdx;
			observer.observe(childInstance);
		}), addFragmentHandleToInstance(childInstance, fragmentInstance));
	}
	function deleteChildFromFragmentInstance(childInstance, fragmentInstance) {
		var eventListeners = fragmentInstance._eventListeners;
		if (null !== eventListeners) for (var i = 0; i < eventListeners.length; i++) {
			var _eventListeners$i4 = eventListeners[i];
			childInstance.removeEventListener(_eventListeners$i4.type, _eventListeners$i4.attachedListener, getAttachOptions(_eventListeners$i4.optionsOrUseCapture));
		}
		3 !== childInstance.nodeType && (eventListeners = fragmentInstance._observers, null !== eventListeners && eventListeners.forEach(function(observer) {
			"string" === typeof observer.rootMargin ? schedulePendingIntersectionUnobserve(fragmentInstance, observer, childInstance) : observer.unobserve(childInstance);
		}), null != childInstance.reactFragments && childInstance.reactFragments.delete(fragmentInstance));
	}
	function clearContainerSparingly(container) {
		var nextNode = container.firstChild;
		nextNode && 10 === nextNode.nodeType && (nextNode = nextNode.nextSibling);
		for (; nextNode;) {
			var node = nextNode;
			nextNode = nextNode.nextSibling;
			switch (node.nodeName) {
				case "HTML":
				case "HEAD":
				case "BODY":
					clearContainerSparingly(node);
					detachDeletedInstance(node);
					continue;
				case "SCRIPT":
				case "STYLE": continue;
				case "LINK": if ("stylesheet" === node.rel.toLowerCase()) continue;
			}
			container.removeChild(node);
		}
	}
	function canHydrateInstance(instance, type, props, inRootOrSingleton) {
		for (; 1 === instance.nodeType;) {
			var anyProps = props;
			if (instance.nodeName.toLowerCase() !== type.toLowerCase()) {
				if (!inRootOrSingleton && ("INPUT" !== instance.nodeName || "hidden" !== instance.type)) break;
			} else if (!inRootOrSingleton) if ("input" === type && "hidden" === instance.type) {
				var name = null == anyProps.name ? null : "" + anyProps.name;
				if ("hidden" === anyProps.type && instance.getAttribute("name") === name) return instance;
			} else return instance;
			else if (!instance[internalHoistableMarker]) switch (type) {
				case "meta":
					if (!instance.hasAttribute("itemprop")) break;
					return instance;
				case "link":
					name = instance.getAttribute("rel");
					if ("stylesheet" === name && instance.hasAttribute("data-precedence")) break;
					else if (name !== anyProps.rel || instance.getAttribute("href") !== (null == anyProps.href || "" === anyProps.href ? null : anyProps.href) || instance.getAttribute("crossorigin") !== (null == anyProps.crossOrigin ? null : anyProps.crossOrigin) || instance.getAttribute("title") !== (null == anyProps.title ? null : anyProps.title)) break;
					return instance;
				case "style":
					if (instance.hasAttribute("data-precedence")) break;
					return instance;
				case "script":
					name = instance.getAttribute("src");
					if ((name !== (null == anyProps.src ? null : anyProps.src) || instance.getAttribute("type") !== (null == anyProps.type ? null : anyProps.type) || instance.getAttribute("crossorigin") !== (null == anyProps.crossOrigin ? null : anyProps.crossOrigin)) && name && instance.hasAttribute("async") && !instance.hasAttribute("itemprop")) break;
					return instance;
				default: return instance;
			}
			instance = getNextHydratable(instance.nextSibling);
			if (null === instance) break;
		}
		return null;
	}
	function canHydrateTextInstance(instance, text, inRootOrSingleton) {
		if ("" === text) return null;
		for (; 3 !== instance.nodeType;) {
			if ((1 !== instance.nodeType || "INPUT" !== instance.nodeName || "hidden" !== instance.type) && !inRootOrSingleton) return null;
			instance = getNextHydratable(instance.nextSibling);
			if (null === instance) return null;
		}
		return instance;
	}
	function canHydrateHydrationBoundary(instance, inRootOrSingleton) {
		for (; 8 !== instance.nodeType;) {
			if ((1 !== instance.nodeType || "INPUT" !== instance.nodeName || "hidden" !== instance.type) && !inRootOrSingleton) return null;
			instance = getNextHydratable(instance.nextSibling);
			if (null === instance) return null;
		}
		return instance;
	}
	function isSuspenseInstancePending(instance) {
		return "$?" === instance.data || "$~" === instance.data;
	}
	function isSuspenseInstanceFallback(instance) {
		return "$!" === instance.data || "$?" === instance.data && "loading" !== instance.ownerDocument.readyState;
	}
	function registerSuspenseInstanceRetry(instance, callback) {
		var ownerDocument = instance.ownerDocument;
		if ("$~" === instance.data) instance._reactRetry = callback;
		else if ("$?" !== instance.data || "loading" !== ownerDocument.readyState) callback();
		else {
			var listener = function() {
				callback();
				ownerDocument.removeEventListener("DOMContentLoaded", listener);
			};
			ownerDocument.addEventListener("DOMContentLoaded", listener);
			instance._reactRetry = listener;
		}
	}
	function getNextHydratable(node) {
		for (; null != node; node = node.nextSibling) {
			var nodeType = node.nodeType;
			if (1 === nodeType || 3 === nodeType) break;
			if (8 === nodeType) {
				nodeType = node.data;
				if ("$" === nodeType || "$!" === nodeType || "$?" === nodeType || "$~" === nodeType || "&" === nodeType || "F!" === nodeType || "F" === nodeType) break;
				if ("/$" === nodeType || "/&" === nodeType) return null;
			}
		}
		return node;
	}
	var previousHydratableOnEnteringScopedSingleton = null;
	function getNextHydratableInstanceAfterHydrationBoundary(hydrationInstance) {
		hydrationInstance = hydrationInstance.nextSibling;
		for (var depth = 0; hydrationInstance;) {
			if (8 === hydrationInstance.nodeType) {
				var data = hydrationInstance.data;
				if ("/$" === data || "/&" === data) {
					if (0 === depth) return getNextHydratable(hydrationInstance.nextSibling);
					depth--;
				} else "$" !== data && "$!" !== data && "$?" !== data && "$~" !== data && "&" !== data || depth++;
			}
			hydrationInstance = hydrationInstance.nextSibling;
		}
		return null;
	}
	function getParentHydrationBoundary(targetInstance) {
		targetInstance = targetInstance.previousSibling;
		for (var depth = 0; targetInstance;) {
			if (8 === targetInstance.nodeType) {
				var data = targetInstance.data;
				if ("$" === data || "$!" === data || "$?" === data || "$~" === data || "&" === data) {
					if (0 === depth) return targetInstance;
					depth--;
				} else "/$" !== data && "/&" !== data || depth++;
			}
			targetInstance = targetInstance.previousSibling;
		}
		return null;
	}
	function setFocusIfFocusable(node, focusOptions) {
		function handleFocus() {
			didFocus = !0;
		}
		if (node.ownerDocument.activeElement === node) return !0;
		var didFocus = !1;
		try {
			node.ownerDocument.addEventListener("focus", handleFocus, !0), (node.focus || HTMLElement.prototype.focus).call(node, focusOptions);
		} finally {
			node.ownerDocument.removeEventListener("focus", handleFocus, !0);
		}
		return didFocus;
	}
	function requestPostPaintCallback(callback) {
		localRequestAnimationFrame(function() {
			localRequestAnimationFrame(function(time) {
				return callback(time);
			});
		});
	}
	function resolveSingletonInstance(type, props, rootContainerInstance) {
		props = getOwnerDocumentFromRootContainer(rootContainerInstance);
		switch (type) {
			case "html":
				type = props.documentElement;
				if (!type) throw Error(formatProdErrorMessage(452));
				return type;
			case "head":
				type = props.head;
				if (!type) throw Error(formatProdErrorMessage(453));
				return type;
			case "body":
				type = props.body;
				if (!type) throw Error(formatProdErrorMessage(454));
				return type;
			default: throw Error(formatProdErrorMessage(451));
		}
	}
	function releaseSingletonInstance(instance, type, props) {
		for (var propKey in props) {
			var propValue = props[propKey];
			props.hasOwnProperty(propKey) && null != propValue && setProp(instance, type, propKey, null, emptyProps, propValue);
		}
		null != props.dangerouslySetInnerHTML && (instance.textContent = "");
		instance.onclick === noop$1 && (instance.onclick = null);
		detachDeletedInstance(instance);
	}
	function clearSingletonPreambleContribution(instance) {
		for (var attributes = instance.attributes; attributes.length;) instance.removeAttributeNode(attributes[0]);
		detachDeletedInstance(instance);
	}
	var preloadPropsMap = /* @__PURE__ */ new Map();
	var preconnectsSet = /* @__PURE__ */ new Set();
	function getHoistableRoot(container) {
		if ("function" === typeof container.getRootNode) {
			var rootNode = container.getRootNode();
			if (9 === rootNode.nodeType || 11 === rootNode.nodeType) return rootNode;
		}
		return 9 === container.nodeType ? container : container.ownerDocument;
	}
	var previousDispatcher = ReactDOMSharedInternals.d;
	ReactDOMSharedInternals.d = {
		f: flushSyncWork,
		r: requestFormReset,
		D: prefetchDNS,
		C: preconnect,
		L: preload,
		m: preloadModule,
		X: preinitScript,
		S: preinitStyle,
		M: preinitModuleScript
	};
	function flushSyncWork() {
		var previousWasRendering = previousDispatcher.f(), wasRendering = flushSyncWork$1();
		return previousWasRendering || wasRendering;
	}
	function requestFormReset(form) {
		var formInst = getInstanceFromNode(form);
		null !== formInst && 5 === formInst.tag && "form" === formInst.type ? requestFormReset$1(formInst) : previousDispatcher.r(form);
	}
	var globalDocument = "undefined" === typeof document ? null : document;
	function preconnectAs(rel, href, crossOrigin) {
		var ownerDocument = globalDocument;
		if (ownerDocument && "string" === typeof href && href) {
			var limitedEscapedHref = escapeSelectorAttributeValueInsideDoubleQuotes(href);
			limitedEscapedHref = "link[rel=\"" + rel + "\"][href=\"" + limitedEscapedHref + "\"]";
			"string" === typeof crossOrigin && (limitedEscapedHref += "[crossorigin=\"" + crossOrigin + "\"]");
			preconnectsSet.has(limitedEscapedHref) || (preconnectsSet.add(limitedEscapedHref), rel = {
				rel,
				crossOrigin,
				href
			}, null === ownerDocument.querySelector(limitedEscapedHref) && (href = ownerDocument.createElement("link"), setInitialProperties(href, "link", rel), markNodeAsHoistable(href), ownerDocument.head.appendChild(href)));
		}
	}
	function prefetchDNS(href) {
		previousDispatcher.D(href);
		preconnectAs("dns-prefetch", href, null);
	}
	function preconnect(href, crossOrigin) {
		previousDispatcher.C(href, crossOrigin);
		preconnectAs("preconnect", href, crossOrigin);
	}
	function preload(href, as, options) {
		previousDispatcher.L(href, as, options);
		var ownerDocument = globalDocument;
		if (ownerDocument && href && as) {
			var preloadSelector = "link[rel=\"preload\"][as=\"" + escapeSelectorAttributeValueInsideDoubleQuotes(as) + "\"]";
			"image" === as ? options && options.imageSrcSet ? (preloadSelector += "[imagesrcset=\"" + escapeSelectorAttributeValueInsideDoubleQuotes(options.imageSrcSet) + "\"]", "string" === typeof options.imageSizes && (preloadSelector += "[imagesizes=\"" + escapeSelectorAttributeValueInsideDoubleQuotes(options.imageSizes) + "\"]")) : preloadSelector += "[href=\"" + escapeSelectorAttributeValueInsideDoubleQuotes(href) + "\"]" : preloadSelector += "[href=\"" + escapeSelectorAttributeValueInsideDoubleQuotes(href) + "\"]";
			var key = preloadSelector;
			switch (as) {
				case "style":
					key = getStyleKey(href);
					break;
				case "script": key = getScriptKey(href);
			}
			if (!(preloadPropsMap.has(key) || (href = assign({
				rel: "preload",
				href: "image" === as && options && options.imageSrcSet ? void 0 : href,
				as
			}, options), preloadPropsMap.set(key, href), null !== ownerDocument.querySelector(preloadSelector) || "style" === as && ownerDocument.querySelector(getStylesheetSelectorFromKey(key)) || "script" === as && ownerDocument.querySelector(getScriptSelectorFromKey(key))))) {
				var instance = ownerDocument.createElement("link");
				setInitialProperties(instance, "link", href);
				"style" === as && (instance[internalLoadPendingKey] = !0, instance.onload = instance.onerror = function() {
					clearPendingLoadOnNode(instance);
				});
				markNodeAsHoistable(instance);
				ownerDocument.head.appendChild(instance);
			}
		}
	}
	function preloadModule(href, options) {
		previousDispatcher.m(href, options);
		var ownerDocument = globalDocument;
		if (ownerDocument && href) {
			var as = options && "string" === typeof options.as ? options.as : "script", preloadSelector = "link[rel=\"modulepreload\"][as=\"" + escapeSelectorAttributeValueInsideDoubleQuotes(as) + "\"][href=\"" + escapeSelectorAttributeValueInsideDoubleQuotes(href) + "\"]", key = preloadSelector;
			switch (as) {
				case "audioworklet":
				case "paintworklet":
				case "serviceworker":
				case "sharedworker":
				case "worker":
				case "script": key = getScriptKey(href);
			}
			if (!preloadPropsMap.has(key) && (href = assign({
				rel: "modulepreload",
				href
			}, options), preloadPropsMap.set(key, href), null === ownerDocument.querySelector(preloadSelector))) {
				switch (as) {
					case "audioworklet":
					case "paintworklet":
					case "serviceworker":
					case "sharedworker":
					case "worker":
					case "script": if (ownerDocument.querySelector(getScriptSelectorFromKey(key))) return;
				}
				as = ownerDocument.createElement("link");
				setInitialProperties(as, "link", href);
				markNodeAsHoistable(as);
				ownerDocument.head.appendChild(as);
			}
		}
	}
	function preinitStyle(href, precedence, options) {
		previousDispatcher.S(href, precedence, options);
		var ownerDocument = globalDocument;
		if (ownerDocument && href) {
			var styles = getResourcesFromRoot(ownerDocument).hoistableStyles, key = getStyleKey(href);
			precedence = precedence || "default";
			var resource = styles.get(key);
			if (!resource) {
				var state = {
					loading: 0,
					preload: null
				};
				if (resource = ownerDocument.querySelector(getStylesheetSelectorFromKey(key))) state.loading = 5;
				else {
					href = assign({
						rel: "stylesheet",
						href,
						"data-precedence": precedence
					}, options);
					(options = preloadPropsMap.get(key)) && adoptPreloadPropsForStylesheet(href, options);
					var link = resource = ownerDocument.createElement("link");
					markNodeAsHoistable(link);
					setInitialProperties(link, "link", href);
					link._p = new Promise(function(resolve, reject) {
						link.onload = resolve;
						link.onerror = reject;
					});
					link.addEventListener("load", function() {
						state.loading |= 1;
					});
					link.addEventListener("error", function() {
						state.loading |= 2;
					});
					state.loading |= 4;
					insertStylesheet(resource, precedence, ownerDocument);
				}
				resource = {
					type: "stylesheet",
					instance: resource,
					count: 1,
					state
				};
				styles.set(key, resource);
			}
		}
	}
	function preinitScript(src, options) {
		previousDispatcher.X(src, options);
		var ownerDocument = globalDocument;
		if (ownerDocument && src) {
			var scripts = getResourcesFromRoot(ownerDocument).hoistableScripts, key = getScriptKey(src), resource = scripts.get(key);
			resource || (resource = ownerDocument.querySelector(getScriptSelectorFromKey(key)), resource || (src = assign({
				src,
				async: !0
			}, options), (options = preloadPropsMap.get(key)) && adoptPreloadPropsForScript(src, options), resource = ownerDocument.createElement("script"), markNodeAsHoistable(resource), setInitialProperties(resource, "link", src), ownerDocument.head.appendChild(resource)), resource = {
				type: "script",
				instance: resource,
				count: 1,
				state: null
			}, scripts.set(key, resource));
		}
	}
	function preinitModuleScript(src, options) {
		previousDispatcher.M(src, options);
		var ownerDocument = globalDocument;
		if (ownerDocument && src) {
			var scripts = getResourcesFromRoot(ownerDocument).hoistableScripts, key = getScriptKey(src), resource = scripts.get(key);
			resource || (resource = ownerDocument.querySelector(getScriptSelectorFromKey(key)), resource || (src = assign({
				src,
				async: !0,
				type: "module"
			}, options), (options = preloadPropsMap.get(key)) && adoptPreloadPropsForScript(src, options), resource = ownerDocument.createElement("script"), markNodeAsHoistable(resource), setInitialProperties(resource, "link", src), ownerDocument.head.appendChild(resource)), resource = {
				type: "script",
				instance: resource,
				count: 1,
				state: null
			}, scripts.set(key, resource));
		}
	}
	function getResource(type, currentProps, pendingProps, currentResource) {
		var JSCompiler_inline_result = (JSCompiler_inline_result = rootInstanceStackCursor.current) ? getHoistableRoot(JSCompiler_inline_result) : null;
		if (!JSCompiler_inline_result) throw Error(formatProdErrorMessage(446));
		switch (type) {
			case "meta":
			case "title": return null;
			case "style": return "string" === typeof pendingProps.precedence && "string" === typeof pendingProps.href ? (pendingProps = getStyleKey(pendingProps.href), currentProps = getResourcesFromRoot(JSCompiler_inline_result).hoistableStyles, currentResource = currentProps.get(pendingProps), currentResource || (currentResource = {
				type: "style",
				instance: null,
				count: 0,
				state: null
			}, currentProps.set(pendingProps, currentResource)), currentResource) : {
				type: "void",
				instance: null,
				count: 0,
				state: null
			};
			case "link":
				if ("stylesheet" === pendingProps.rel && "string" === typeof pendingProps.href && "string" === typeof pendingProps.precedence) {
					type = getStyleKey(pendingProps.href);
					var styles$268 = getResourcesFromRoot(JSCompiler_inline_result).hoistableStyles, resource$269 = styles$268.get(type);
					resource$269 || (JSCompiler_inline_result = JSCompiler_inline_result.ownerDocument || JSCompiler_inline_result, resource$269 = {
						type: "stylesheet",
						instance: null,
						count: 0,
						state: {
							loading: 0,
							preload: null
						}
					}, styles$268.set(type, resource$269), (styles$268 = JSCompiler_inline_result.querySelector(getStylesheetSelectorFromKey(type))) ? styles$268._p || (resource$269.instance = styles$268, resource$269.state.loading = 5) : (styles$268 = preloadPropsMap.get(type), styles$268 || (styles$268 = {
						rel: "preload",
						as: "style",
						href: pendingProps.href,
						crossOrigin: pendingProps.crossOrigin,
						integrity: pendingProps.integrity,
						media: pendingProps.media,
						hrefLang: pendingProps.hrefLang,
						referrerPolicy: pendingProps.referrerPolicy
					}, preloadPropsMap.set(type, styles$268)), preloadStylesheet(JSCompiler_inline_result, type, styles$268, resource$269.state)));
					if (currentProps && null === currentResource) throw Error(formatProdErrorMessage(528, ""));
					return resource$269;
				}
				if (currentProps && null !== currentResource) throw Error(formatProdErrorMessage(529, ""));
				return null;
			case "script": return currentProps = pendingProps.async, pendingProps = pendingProps.src, "string" === typeof pendingProps && currentProps && "function" !== typeof currentProps && "symbol" !== typeof currentProps ? (pendingProps = getScriptKey(pendingProps), currentProps = getResourcesFromRoot(JSCompiler_inline_result).hoistableScripts, currentResource = currentProps.get(pendingProps), currentResource || (currentResource = {
				type: "script",
				instance: null,
				count: 0,
				state: null
			}, currentProps.set(pendingProps, currentResource)), currentResource) : {
				type: "void",
				instance: null,
				count: 0,
				state: null
			};
			default: throw Error(formatProdErrorMessage(444, type));
		}
	}
	function getStyleKey(href) {
		return "href=\"" + escapeSelectorAttributeValueInsideDoubleQuotes(href) + "\"";
	}
	function getStylesheetSelectorFromKey(key) {
		return "link[rel=\"stylesheet\"][" + key + "]";
	}
	function stylesheetPropsFromRawProps(rawProps) {
		return assign({}, rawProps, {
			"data-precedence": rawProps.precedence,
			precedence: null
		});
	}
	function preloadStylesheet(ownerDocument, key, preloadProps, state) {
		if (key = ownerDocument.querySelector("link[rel=\"preload\"][as=\"style\"][" + key + "]")) {
			if (!0 !== key[internalLoadPendingKey]) {
				state.loading = 1;
				return;
			}
		} else key = ownerDocument.createElement("link"), key[internalLoadPendingKey] = !0, key.onload = key.onerror = clearPendingLoadOnNode.bind(null, key), setInitialProperties(key, "link", preloadProps), markNodeAsHoistable(key), ownerDocument.head.appendChild(key);
		state.preload = key;
		key.addEventListener("load", function() {
			return state.loading |= 1;
		});
		key.addEventListener("error", function() {
			return state.loading |= 2;
		});
	}
	function getScriptKey(src) {
		return "[src=\"" + escapeSelectorAttributeValueInsideDoubleQuotes(src) + "\"]";
	}
	function getScriptSelectorFromKey(key) {
		return "script[async]" + key;
	}
	function acquireResource(hoistableRoot, resource, props) {
		resource.count++;
		if (null === resource.instance) switch (resource.type) {
			case "style":
				var instance = hoistableRoot.querySelector("style[data-href~=\"" + escapeSelectorAttributeValueInsideDoubleQuotes(props.href) + "\"]");
				if (instance) return resource.instance = instance, markNodeAsHoistable(instance), instance;
				var styleProps = assign({}, props, {
					"data-href": props.href,
					"data-precedence": props.precedence,
					href: null,
					precedence: null
				});
				instance = (hoistableRoot.ownerDocument || hoistableRoot).createElement("style");
				markNodeAsHoistable(instance);
				setInitialProperties(instance, "style", styleProps);
				insertStylesheet(instance, props.precedence, hoistableRoot);
				return resource.instance = instance;
			case "stylesheet":
				styleProps = getStyleKey(props.href);
				var instance$274 = hoistableRoot.querySelector(getStylesheetSelectorFromKey(styleProps));
				if (instance$274) return resource.state.loading |= 4, resource.instance = instance$274, markNodeAsHoistable(instance$274), instance$274;
				instance = stylesheetPropsFromRawProps(props);
				(styleProps = preloadPropsMap.get(styleProps)) && adoptPreloadPropsForStylesheet(instance, styleProps);
				instance$274 = (hoistableRoot.ownerDocument || hoistableRoot).createElement("link");
				markNodeAsHoistable(instance$274);
				var linkInstance = instance$274;
				linkInstance._p = new Promise(function(resolve, reject) {
					linkInstance.onload = resolve;
					linkInstance.onerror = reject;
				});
				setInitialProperties(instance$274, "link", instance);
				resource.state.loading |= 4;
				insertStylesheet(instance$274, props.precedence, hoistableRoot);
				return resource.instance = instance$274;
			case "script":
				instance$274 = getScriptKey(props.src);
				if (styleProps = hoistableRoot.querySelector(getScriptSelectorFromKey(instance$274))) return resource.instance = styleProps, markNodeAsHoistable(styleProps), styleProps;
				instance = props;
				if (styleProps = preloadPropsMap.get(instance$274)) instance = assign({}, props), adoptPreloadPropsForScript(instance, styleProps);
				hoistableRoot = hoistableRoot.ownerDocument || hoistableRoot;
				styleProps = hoistableRoot.createElement("script");
				markNodeAsHoistable(styleProps);
				setInitialProperties(styleProps, "link", instance);
				hoistableRoot.head.appendChild(styleProps);
				return resource.instance = styleProps;
			case "void": return null;
			default: throw Error(formatProdErrorMessage(443, resource.type));
		}
		else "stylesheet" === resource.type && 0 === (resource.state.loading & 4) && (instance = resource.instance, resource.state.loading |= 4, insertStylesheet(instance, props.precedence, hoistableRoot));
		return resource.instance;
	}
	function insertStylesheet(instance, precedence, root) {
		for (var nodes = root.querySelectorAll("link[rel=\"stylesheet\"][data-precedence],style[data-precedence]"), last = nodes.length ? nodes[nodes.length - 1] : null, prior = last, i = 0; i < nodes.length; i++) {
			var node = nodes[i];
			if (node.dataset.precedence === precedence) prior = node;
			else if (prior !== last) break;
		}
		prior ? prior.parentNode.insertBefore(instance, prior.nextSibling) : (precedence = 9 === root.nodeType ? root.head : root, precedence.insertBefore(instance, precedence.firstChild));
	}
	function adoptPreloadPropsForStylesheet(stylesheetProps, preloadProps) {
		stylesheetProps.crossOrigin ??= preloadProps.crossOrigin;
		stylesheetProps.referrerPolicy ??= preloadProps.referrerPolicy;
		stylesheetProps.title ??= preloadProps.title;
	}
	function adoptPreloadPropsForScript(scriptProps, preloadProps) {
		scriptProps.crossOrigin ??= preloadProps.crossOrigin;
		scriptProps.referrerPolicy ??= preloadProps.referrerPolicy;
		scriptProps.integrity ??= preloadProps.integrity;
	}
	var tagCaches = null;
	function getHydratableHoistableCache(type, keyAttribute, ownerDocument) {
		if (null === tagCaches) {
			var cache = /* @__PURE__ */ new Map();
			var caches = tagCaches = /* @__PURE__ */ new Map();
			caches.set(ownerDocument, cache);
		} else caches = tagCaches, cache = caches.get(ownerDocument), cache || (cache = /* @__PURE__ */ new Map(), caches.set(ownerDocument, cache));
		if (cache.has(type)) return cache;
		cache.set(type, null);
		ownerDocument = ownerDocument.getElementsByTagName(type);
		for (caches = 0; caches < ownerDocument.length; caches++) {
			var node = ownerDocument[caches];
			if (!(node[internalHoistableMarker] || node[internalInstanceKey] || "link" === type && "stylesheet" === node.getAttribute("rel")) && "http://www.w3.org/2000/svg" !== node.namespaceURI) {
				var nodeKey = node.getAttribute(keyAttribute) || "";
				nodeKey = type + nodeKey;
				var existing = cache.get(nodeKey);
				existing ? existing.push(node) : cache.set(nodeKey, [node]);
			}
		}
		return cache;
	}
	function mountHoistable(hoistableRoot, type, instance) {
		hoistableRoot = hoistableRoot.ownerDocument || hoistableRoot;
		hoistableRoot.head.insertBefore(instance, "title" === type ? hoistableRoot.querySelector("head > title") : null);
	}
	function isHostHoistableType(type, props, hostContext) {
		if (1 === hostContext || null != props.itemProp) return !1;
		switch (type) {
			case "meta":
			case "title": return !0;
			case "style":
				if ("string" !== typeof props.precedence || "string" !== typeof props.href || "" === props.href) break;
				return !0;
			case "link":
				if ("string" !== typeof props.rel || "string" !== typeof props.href || "" === props.href || props.onLoad || props.onError) break;
				switch (props.rel) {
					case "stylesheet": return type = props.disabled, "string" === typeof props.precedence && null == type;
					default: return !0;
				}
			case "script": if (props.async && "function" !== typeof props.async && "symbol" !== typeof props.async && !props.onLoad && !props.onError && props.src && "string" === typeof props.src) return !0;
		}
		return !1;
	}
	function maySuspendCommit(type, props) {
		return "img" === type && null != props.src && "" !== props.src && null == props.onLoad && "lazy" !== props.loading;
	}
	function preloadResource(resource) {
		return "stylesheet" === resource.type && 0 === (resource.state.loading & 3) ? !1 : !0;
	}
	function estimateImageBytes(instance) {
		return (instance.width || 100) * (instance.height || 100) * ("number" === typeof devicePixelRatio ? devicePixelRatio : 1) * .25;
	}
	function suspendInstance(state, instance) {
		"function" === typeof instance.decode && (state.imgCount++, instance.complete || (state.imgBytes += estimateImageBytes(instance), state.suspenseyImages.push(instance)), state = onUnsuspendImg.bind(state), instance.decode().then(state, state));
	}
	function suspendResource(state, hoistableRoot, resource, props) {
		if ("stylesheet" === resource.type && ("string" !== typeof props.media || !1 !== matchMedia(props.media).matches) && 0 === (resource.state.loading & 4)) {
			if (null === resource.instance) {
				var key = getStyleKey(props.href), instance = hoistableRoot.querySelector(getStylesheetSelectorFromKey(key));
				if (instance) {
					hoistableRoot = instance._p;
					null !== hoistableRoot && "object" === typeof hoistableRoot && "function" === typeof hoistableRoot.then && (state.count++, state = onUnsuspend.bind(state), hoistableRoot.then(state, state));
					resource.state.loading |= 4;
					resource.instance = instance;
					markNodeAsHoistable(instance);
					return;
				}
				instance = hoistableRoot.ownerDocument || hoistableRoot;
				props = stylesheetPropsFromRawProps(props);
				(key = preloadPropsMap.get(key)) && adoptPreloadPropsForStylesheet(props, key);
				instance = instance.createElement("link");
				markNodeAsHoistable(instance);
				var linkInstance = instance;
				linkInstance._p = new Promise(function(resolve, reject) {
					linkInstance.onload = resolve;
					linkInstance.onerror = reject;
				});
				setInitialProperties(instance, "link", props);
				resource.instance = instance;
			}
			null === state.stylesheets && (state.stylesheets = /* @__PURE__ */ new Map());
			state.stylesheets.set(resource, hoistableRoot);
			(hoistableRoot = resource.state.preload) && 0 === (resource.state.loading & 3) && (state.count++, resource = onUnsuspend.bind(state), hoistableRoot.addEventListener("load", resource), hoistableRoot.addEventListener("error", resource));
		}
	}
	var estimatedBytesWithinLimit = 0;
	function waitForCommitToBeReady(state, timeoutOffset) {
		state.stylesheets && 0 === state.count && insertSuspendedStylesheets(state, state.stylesheets);
		return 0 < state.count || 0 < state.imgCount ? function(commit) {
			var stylesheetTimer = setTimeout(function() {
				state.stylesheets && insertSuspendedStylesheets(state, state.stylesheets);
				if (state.unsuspend) {
					var unsuspend = state.unsuspend;
					state.unsuspend = null;
					unsuspend();
				}
			}, 6e4 + timeoutOffset);
			0 < state.imgBytes && 0 === estimatedBytesWithinLimit && (estimatedBytesWithinLimit = 62500 * estimateBandwidth());
			var imgTimer = setTimeout(function() {
				state.waitingForImages = !1;
				if (0 === state.count && (state.stylesheets && insertSuspendedStylesheets(state, state.stylesheets), state.unsuspend)) {
					var unsuspend = state.unsuspend;
					state.unsuspend = null;
					unsuspend();
				}
			}, (state.imgBytes > estimatedBytesWithinLimit ? 50 : 800) + timeoutOffset);
			state.unsuspend = commit;
			return function() {
				state.unsuspend = null;
				clearTimeout(stylesheetTimer);
				clearTimeout(imgTimer);
			};
		} : null;
	}
	function checkIfFullyUnsuspended(state) {
		if (0 === state.count && (0 === state.imgCount || !state.waitingForImages)) {
			if (state.stylesheets) insertSuspendedStylesheets(state, state.stylesheets);
			else if (state.unsuspend) {
				var unsuspend = state.unsuspend;
				state.unsuspend = null;
				unsuspend();
			}
		}
	}
	function onUnsuspend() {
		this.count--;
		checkIfFullyUnsuspended(this);
	}
	function onUnsuspendImg() {
		this.imgCount--;
		checkIfFullyUnsuspended(this);
	}
	var precedencesByRoot = null;
	function insertSuspendedStylesheets(state, resources) {
		state.stylesheets = null;
		null !== state.unsuspend && (state.count++, precedencesByRoot = /* @__PURE__ */ new Map(), resources.forEach(insertStylesheetIntoRoot, state), precedencesByRoot = null, onUnsuspend.call(state));
	}
	function insertStylesheetIntoRoot(root, resource) {
		if (!(resource.state.loading & 4)) {
			var precedences = precedencesByRoot.get(root);
			if (precedences) var last = precedences.get(null);
			else {
				precedences = /* @__PURE__ */ new Map();
				precedencesByRoot.set(root, precedences);
				for (var nodes = root.querySelectorAll("link[data-precedence],style[data-precedence]"), i = 0; i < nodes.length; i++) {
					var node = nodes[i];
					if ("LINK" === node.nodeName || "not all" !== node.getAttribute("media")) precedences.set(node.dataset.precedence, node), last = node;
				}
				last && precedences.set(null, last);
			}
			nodes = resource.instance;
			node = nodes.getAttribute("data-precedence");
			i = precedences.get(node) || last;
			i === last && precedences.set(null, nodes);
			precedences.set(node, nodes);
			this.count++;
			last = onUnsuspend.bind(this);
			nodes.addEventListener("load", last);
			nodes.addEventListener("error", last);
			i ? i.parentNode.insertBefore(nodes, i.nextSibling) : (root = 9 === root.nodeType ? root.head : root, root.insertBefore(nodes, root.firstChild));
			resource.state.loading |= 4;
		}
	}
	var HostTransitionContext = {
		$$typeof: REACT_CONTEXT_TYPE,
		Provider: null,
		Consumer: null,
		_currentValue: sharedNotPendingObject,
		_currentValue2: sharedNotPendingObject,
		_threadCount: 0
	};
	function FiberRootNode(containerInfo, tag, hydrate, identifierPrefix, onUncaughtError, onCaughtError, onRecoverableError, onDefaultTransitionIndicator, formState) {
		this.tag = 1;
		this.containerInfo = containerInfo;
		this.pingCache = this.current = this.pendingChildren = null;
		this.timeoutHandle = -1;
		this.callbackNode = this.next = this.pendingContext = this.context = this.cancelPendingCommit = null;
		this.callbackPriority = 0;
		this.expirationTimes = createLaneMap(-1);
		this.entangledLanes = this.shellSuspendCounter = this.errorRecoveryDisabledLanes = this.expiredLanes = this.warmLanes = this.pingedLanes = this.suspendedLanes = this.pendingLanes = 0;
		this.entanglements = createLaneMap(0);
		this.hiddenUpdates = createLaneMap(null);
		this.identifierPrefix = identifierPrefix;
		this.onUncaughtError = onUncaughtError;
		this.onCaughtError = onCaughtError;
		this.onRecoverableError = onRecoverableError;
		this.pooledCache = null;
		this.pooledCacheLanes = 0;
		this.formState = formState;
		this.transitionTypes = null;
		this.incompleteTransitions = /* @__PURE__ */ new Map();
	}
	function createFiberRoot(containerInfo, tag, hydrate, initialChildren, hydrationCallbacks, isStrictMode, identifierPrefix, formState, onUncaughtError, onCaughtError, onRecoverableError, onDefaultTransitionIndicator) {
		containerInfo = new FiberRootNode(containerInfo, tag, hydrate, identifierPrefix, onUncaughtError, onCaughtError, onRecoverableError, onDefaultTransitionIndicator, formState);
		tag = 1;
		!0 === isStrictMode && (tag |= 24);
		isStrictMode = createFiberImplClass(3, null, null, tag);
		containerInfo.current = isStrictMode;
		isStrictMode.stateNode = containerInfo;
		tag = createCache();
		tag.refCount++;
		containerInfo.pooledCache = tag;
		tag.refCount++;
		isStrictMode.memoizedState = {
			element: initialChildren,
			isDehydrated: hydrate,
			cache: tag
		};
		initializeUpdateQueue(isStrictMode);
		return containerInfo;
	}
	function getContextForSubtree(parentComponent) {
		if (!parentComponent) return emptyContextObject;
		parentComponent = emptyContextObject;
		return parentComponent;
	}
	function updateContainerImpl(rootFiber, lane, element, container, parentComponent, callback) {
		parentComponent = getContextForSubtree(parentComponent);
		null === container.context ? container.context = parentComponent : container.pendingContext = parentComponent;
		container = createUpdate(lane);
		container.payload = { element };
		callback = void 0 === callback ? null : callback;
		null !== callback && (container.callback = callback);
		element = enqueueUpdate(rootFiber, container, lane);
		null !== element && (scheduleUpdateOnFiber(element, rootFiber, lane), entangleTransitions(element, rootFiber, lane));
	}
	function markRetryLaneImpl(fiber, retryLane) {
		fiber = fiber.memoizedState;
		if (null !== fiber && null !== fiber.dehydrated) {
			var a = fiber.retryLane;
			fiber.retryLane = 0 !== a && a < retryLane ? a : retryLane;
		}
	}
	function markRetryLaneIfNotHydrated(fiber, retryLane) {
		markRetryLaneImpl(fiber, retryLane);
		(fiber = fiber.alternate) && markRetryLaneImpl(fiber, retryLane);
	}
	function attemptContinuousHydration(fiber) {
		if (13 === fiber.tag || 31 === fiber.tag) {
			var root = enqueueConcurrentRenderForLane(fiber, 67108864);
			null !== root && scheduleUpdateOnFiber(root, fiber, 67108864);
			markRetryLaneIfNotHydrated(fiber, 67108864);
		}
	}
	function attemptHydrationAtCurrentPriority(fiber) {
		if (13 === fiber.tag || 31 === fiber.tag) {
			var lane = requestUpdateLane();
			lane = getBumpedLaneForHydrationByLane(lane);
			var root = enqueueConcurrentRenderForLane(fiber, lane);
			null !== root && scheduleUpdateOnFiber(root, fiber, lane);
			markRetryLaneIfNotHydrated(fiber, lane);
		}
	}
	var _enabled = !0;
	function dispatchDiscreteEvent(domEventName, eventSystemFlags, container, nativeEvent) {
		var prevTransition = ReactSharedInternals.T;
		ReactSharedInternals.T = null;
		var previousPriority = ReactDOMSharedInternals.p;
		try {
			ReactDOMSharedInternals.p = 2, dispatchEvent(domEventName, eventSystemFlags, container, nativeEvent);
		} finally {
			ReactDOMSharedInternals.p = previousPriority, ReactSharedInternals.T = prevTransition;
		}
	}
	function dispatchContinuousEvent(domEventName, eventSystemFlags, container, nativeEvent) {
		var prevTransition = ReactSharedInternals.T;
		ReactSharedInternals.T = null;
		var previousPriority = ReactDOMSharedInternals.p;
		try {
			ReactDOMSharedInternals.p = 8, dispatchEvent(domEventName, eventSystemFlags, container, nativeEvent);
		} finally {
			ReactDOMSharedInternals.p = previousPriority, ReactSharedInternals.T = prevTransition;
		}
	}
	function dispatchEvent(domEventName, eventSystemFlags, targetContainer, nativeEvent) {
		if (_enabled) {
			var blockedOn = findInstanceBlockingEvent(nativeEvent);
			if (null === blockedOn) dispatchEventForPluginEventSystem(domEventName, eventSystemFlags, nativeEvent, return_targetInst, targetContainer), clearIfContinuousEvent(domEventName, nativeEvent);
			else if (queueIfContinuousEvent(blockedOn, domEventName, eventSystemFlags, targetContainer, nativeEvent)) nativeEvent.stopPropagation();
			else if (clearIfContinuousEvent(domEventName, nativeEvent), eventSystemFlags & 4 && -1 < discreteReplayableEvents.indexOf(domEventName)) {
				for (; null !== blockedOn;) {
					var fiber = getInstanceFromNode(blockedOn);
					if (null !== fiber) switch (fiber.tag) {
						case 3:
							fiber = fiber.stateNode;
							if (fiber.current.memoizedState.isDehydrated) {
								var lanes = getHighestPriorityLanes(fiber.pendingLanes);
								if (0 !== lanes) {
									var root = fiber;
									root.pendingLanes |= 2;
									for (root.entangledLanes |= 2; lanes;) {
										var lane = 1 << 31 - clz32(lanes);
										root.entanglements[1] |= lane;
										lanes &= ~lane;
									}
									ensureRootIsScheduled(fiber);
									0 === (executionContext & 6) && (workInProgressRootRenderTargetTime = now() + 500, flushSyncWorkAcrossRoots_impl(0, !1));
								}
							}
							break;
						case 31:
						case 13: root = enqueueConcurrentRenderForLane(fiber, 2), null !== root && scheduleUpdateOnFiber(root, fiber, 2), flushSyncWork$1(), markRetryLaneIfNotHydrated(fiber, 2);
					}
					fiber = findInstanceBlockingEvent(nativeEvent);
					null === fiber && dispatchEventForPluginEventSystem(domEventName, eventSystemFlags, nativeEvent, return_targetInst, targetContainer);
					if (fiber === blockedOn) break;
					blockedOn = fiber;
				}
				null !== blockedOn && nativeEvent.stopPropagation();
			} else dispatchEventForPluginEventSystem(domEventName, eventSystemFlags, nativeEvent, null, targetContainer);
		}
	}
	function findInstanceBlockingEvent(nativeEvent) {
		nativeEvent = getEventTarget(nativeEvent);
		return findInstanceBlockingTarget(nativeEvent);
	}
	var return_targetInst = null;
	function findInstanceBlockingTarget(targetNode) {
		return_targetInst = null;
		targetNode = getClosestInstanceFromNode(targetNode);
		if (null !== targetNode) {
			var nearestMounted = getNearestMountedFiber(targetNode);
			if (null === nearestMounted) targetNode = null;
			else {
				var tag = nearestMounted.tag;
				if (13 === tag) {
					targetNode = getSuspenseInstanceFromFiber(nearestMounted);
					if (null !== targetNode) return targetNode;
					targetNode = null;
				} else if (31 === tag) {
					targetNode = getActivityInstanceFromFiber(nearestMounted);
					if (null !== targetNode) return targetNode;
					targetNode = null;
				} else if (3 === tag) {
					if (nearestMounted.stateNode.current.memoizedState.isDehydrated) return 3 === nearestMounted.tag ? nearestMounted.stateNode.containerInfo : null;
					targetNode = null;
				} else nearestMounted !== targetNode && (targetNode = null);
			}
		}
		return_targetInst = targetNode;
		return null;
	}
	function getEventPriority(domEventName) {
		switch (domEventName) {
			case "beforetoggle":
			case "cancel":
			case "click":
			case "close":
			case "contextmenu":
			case "copy":
			case "cut":
			case "auxclick":
			case "dblclick":
			case "dragend":
			case "dragstart":
			case "drop":
			case "focusin":
			case "focusout":
			case "input":
			case "invalid":
			case "keydown":
			case "keypress":
			case "keyup":
			case "mousedown":
			case "mouseup":
			case "paste":
			case "pause":
			case "play":
			case "pointercancel":
			case "pointerdown":
			case "pointerup":
			case "ratechange":
			case "reset":
			case "seeked":
			case "submit":
			case "toggle":
			case "touchcancel":
			case "touchend":
			case "touchstart":
			case "volumechange":
			case "change":
			case "selectionchange":
			case "textInput":
			case "compositionstart":
			case "compositionend":
			case "compositionupdate":
			case "beforeblur":
			case "afterblur":
			case "beforeinput":
			case "blur":
			case "fullscreenchange":
			case "fullscreenerror":
			case "focus":
			case "hashchange":
			case "popstate":
			case "select":
			case "selectstart": return 2;
			case "drag":
			case "dragenter":
			case "dragexit":
			case "dragleave":
			case "dragover":
			case "mousemove":
			case "mouseout":
			case "mouseover":
			case "pointermove":
			case "pointerout":
			case "pointerover":
			case "resize":
			case "scroll":
			case "touchmove":
			case "wheel":
			case "mouseenter":
			case "mouseleave":
			case "pointerenter":
			case "pointerleave": return 8;
			case "message": switch (getCurrentPriorityLevel()) {
				case ImmediatePriority: return 2;
				case UserBlockingPriority: return 8;
				case NormalPriority$1:
				case LowPriority: return 32;
				case IdlePriority: return 268435456;
				default: return 32;
			}
			default: return 32;
		}
	}
	var hasScheduledReplayAttempt = !1;
	var queuedFocus = null;
	var queuedDrag = null;
	var queuedMouse = null;
	var queuedPointers = /* @__PURE__ */ new Map();
	var queuedPointerCaptures = /* @__PURE__ */ new Map();
	var queuedExplicitHydrationTargets = [];
	var discreteReplayableEvents = "mousedown mouseup touchcancel touchend touchstart auxclick dblclick pointercancel pointerdown pointerup dragend dragstart drop compositionend compositionstart keydown keypress keyup input textInput copy cut paste click change contextmenu reset".split(" ");
	function clearIfContinuousEvent(domEventName, nativeEvent) {
		switch (domEventName) {
			case "focusin":
			case "focusout":
				queuedFocus = null;
				break;
			case "dragenter":
			case "dragleave":
				queuedDrag = null;
				break;
			case "mouseover":
			case "mouseout":
				queuedMouse = null;
				break;
			case "pointerover":
			case "pointerout":
				queuedPointers.delete(nativeEvent.pointerId);
				break;
			case "gotpointercapture":
			case "lostpointercapture": queuedPointerCaptures.delete(nativeEvent.pointerId);
		}
	}
	function accumulateOrCreateContinuousQueuedReplayableEvent(existingQueuedEvent, blockedOn, domEventName, eventSystemFlags, targetContainer, nativeEvent) {
		if (null === existingQueuedEvent || existingQueuedEvent.nativeEvent !== nativeEvent) return existingQueuedEvent = {
			blockedOn,
			domEventName,
			eventSystemFlags,
			nativeEvent,
			targetContainers: [targetContainer]
		}, null !== blockedOn && (blockedOn = getInstanceFromNode(blockedOn), null !== blockedOn && attemptContinuousHydration(blockedOn)), existingQueuedEvent;
		existingQueuedEvent.eventSystemFlags |= eventSystemFlags;
		blockedOn = existingQueuedEvent.targetContainers;
		null !== targetContainer && -1 === blockedOn.indexOf(targetContainer) && blockedOn.push(targetContainer);
		return existingQueuedEvent;
	}
	function queueIfContinuousEvent(blockedOn, domEventName, eventSystemFlags, targetContainer, nativeEvent) {
		switch (domEventName) {
			case "focusin": return queuedFocus = accumulateOrCreateContinuousQueuedReplayableEvent(queuedFocus, blockedOn, domEventName, eventSystemFlags, targetContainer, nativeEvent), !0;
			case "dragenter": return queuedDrag = accumulateOrCreateContinuousQueuedReplayableEvent(queuedDrag, blockedOn, domEventName, eventSystemFlags, targetContainer, nativeEvent), !0;
			case "mouseover": return queuedMouse = accumulateOrCreateContinuousQueuedReplayableEvent(queuedMouse, blockedOn, domEventName, eventSystemFlags, targetContainer, nativeEvent), !0;
			case "pointerover":
				var pointerId = nativeEvent.pointerId;
				queuedPointers.set(pointerId, accumulateOrCreateContinuousQueuedReplayableEvent(queuedPointers.get(pointerId) || null, blockedOn, domEventName, eventSystemFlags, targetContainer, nativeEvent));
				return !0;
			case "gotpointercapture": return pointerId = nativeEvent.pointerId, queuedPointerCaptures.set(pointerId, accumulateOrCreateContinuousQueuedReplayableEvent(queuedPointerCaptures.get(pointerId) || null, blockedOn, domEventName, eventSystemFlags, targetContainer, nativeEvent)), !0;
		}
		return !1;
	}
	function attemptExplicitHydrationTarget(queuedTarget) {
		var targetInst = getClosestInstanceFromNode(queuedTarget.target);
		if (null !== targetInst) {
			var nearestMounted = getNearestMountedFiber(targetInst);
			if (null !== nearestMounted) {
				if (targetInst = nearestMounted.tag, 13 === targetInst) {
					if (targetInst = getSuspenseInstanceFromFiber(nearestMounted), null !== targetInst) {
						queuedTarget.blockedOn = targetInst;
						runWithPriority(queuedTarget.priority, function() {
							attemptHydrationAtCurrentPriority(nearestMounted);
						});
						return;
					}
				} else if (31 === targetInst) {
					if (targetInst = getActivityInstanceFromFiber(nearestMounted), null !== targetInst) {
						queuedTarget.blockedOn = targetInst;
						runWithPriority(queuedTarget.priority, function() {
							attemptHydrationAtCurrentPriority(nearestMounted);
						});
						return;
					}
				} else if (3 === targetInst && nearestMounted.stateNode.current.memoizedState.isDehydrated) {
					queuedTarget.blockedOn = 3 === nearestMounted.tag ? nearestMounted.stateNode.containerInfo : null;
					return;
				}
			}
		}
		queuedTarget.blockedOn = null;
	}
	function attemptReplayContinuousQueuedEvent(queuedEvent) {
		if (null !== queuedEvent.blockedOn) return !1;
		for (var targetContainers = queuedEvent.targetContainers; 0 < targetContainers.length;) {
			var nextBlockedOn = findInstanceBlockingEvent(queuedEvent.nativeEvent);
			if (null === nextBlockedOn) {
				nextBlockedOn = queuedEvent.nativeEvent;
				var nativeEventClone = new nextBlockedOn.constructor(nextBlockedOn.type, nextBlockedOn);
				currentReplayingEvent = nativeEventClone;
				nextBlockedOn.target.dispatchEvent(nativeEventClone);
				currentReplayingEvent = null;
			} else return targetContainers = getInstanceFromNode(nextBlockedOn), null !== targetContainers && attemptContinuousHydration(targetContainers), queuedEvent.blockedOn = nextBlockedOn, !1;
			targetContainers.shift();
		}
		return !0;
	}
	function attemptReplayContinuousQueuedEventInMap(queuedEvent, key, map) {
		attemptReplayContinuousQueuedEvent(queuedEvent) && map.delete(key);
	}
	function replayUnblockedEvents() {
		hasScheduledReplayAttempt = !1;
		null !== queuedFocus && attemptReplayContinuousQueuedEvent(queuedFocus) && (queuedFocus = null);
		null !== queuedDrag && attemptReplayContinuousQueuedEvent(queuedDrag) && (queuedDrag = null);
		null !== queuedMouse && attemptReplayContinuousQueuedEvent(queuedMouse) && (queuedMouse = null);
		queuedPointers.forEach(attemptReplayContinuousQueuedEventInMap);
		queuedPointerCaptures.forEach(attemptReplayContinuousQueuedEventInMap);
	}
	function scheduleCallbackIfUnblocked(queuedEvent, unblocked) {
		queuedEvent.blockedOn === unblocked && (queuedEvent.blockedOn = null, hasScheduledReplayAttempt || (hasScheduledReplayAttempt = !0, Scheduler.unstable_scheduleCallback(Scheduler.unstable_NormalPriority, replayUnblockedEvents)));
	}
	var lastScheduledReplayQueue = null;
	function scheduleReplayQueueIfNeeded(formReplayingQueue) {
		lastScheduledReplayQueue !== formReplayingQueue && (lastScheduledReplayQueue = formReplayingQueue, Scheduler.unstable_scheduleCallback(Scheduler.unstable_NormalPriority, function() {
			lastScheduledReplayQueue === formReplayingQueue && (lastScheduledReplayQueue = null);
			for (var i = 0; i < formReplayingQueue.length; i += 3) {
				var form = formReplayingQueue[i], submitterOrAction = formReplayingQueue[i + 1], formData = formReplayingQueue[i + 2];
				if ("function" !== typeof submitterOrAction) if (null === findInstanceBlockingTarget(submitterOrAction || form)) continue;
				else break;
				var formInst = getInstanceFromNode(form);
				null !== formInst && (formReplayingQueue.splice(i, 3), i -= 3, startHostTransition(formInst, {
					pending: !0,
					data: formData,
					method: form.method,
					action: submitterOrAction
				}, submitterOrAction, formData));
			}
		}));
	}
	function retryIfBlockedOn(unblocked) {
		function unblock(queuedEvent) {
			return scheduleCallbackIfUnblocked(queuedEvent, unblocked);
		}
		null !== queuedFocus && scheduleCallbackIfUnblocked(queuedFocus, unblocked);
		null !== queuedDrag && scheduleCallbackIfUnblocked(queuedDrag, unblocked);
		null !== queuedMouse && scheduleCallbackIfUnblocked(queuedMouse, unblocked);
		queuedPointers.forEach(unblock);
		queuedPointerCaptures.forEach(unblock);
		for (var i = 0; i < queuedExplicitHydrationTargets.length; i++) {
			var queuedTarget = queuedExplicitHydrationTargets[i];
			queuedTarget.blockedOn === unblocked && (queuedTarget.blockedOn = null);
		}
		for (; 0 < queuedExplicitHydrationTargets.length && (i = queuedExplicitHydrationTargets[0], null === i.blockedOn);) attemptExplicitHydrationTarget(i), null === i.blockedOn && queuedExplicitHydrationTargets.shift();
		i = (unblocked.ownerDocument || unblocked).$$reactFormReplay;
		if (null != i) for (queuedTarget = 0; queuedTarget < i.length; queuedTarget += 3) {
			var form = i[queuedTarget], submitterOrAction = i[queuedTarget + 1], formProps = form[internalPropsKey] || null;
			if ("function" === typeof submitterOrAction) formProps || scheduleReplayQueueIfNeeded(i);
			else if (formProps) {
				var action = null;
				if (submitterOrAction && submitterOrAction.hasAttribute("formAction")) {
					if (form = submitterOrAction, formProps = submitterOrAction[internalPropsKey] || null) action = formProps.formAction;
					else if (null !== findInstanceBlockingTarget(form)) continue;
				} else action = formProps.action;
				"function" === typeof action ? i[queuedTarget + 1] = action : (i.splice(queuedTarget, 3), queuedTarget -= 3);
				scheduleReplayQueueIfNeeded(i);
			}
		}
	}
	function defaultOnDefaultTransitionIndicator() {
		function handleNavigate(event) {
			event.canIntercept && "react-transition" === event.info && event.intercept({
				handler: function() {
					return new Promise(function(resolve) {
						return pendingResolve = resolve;
					});
				},
				focusReset: "manual",
				scroll: "manual"
			});
		}
		function handleNavigateComplete() {
			null !== pendingResolve && (pendingResolve(), pendingResolve = null);
			isCancelled || setTimeout(startFakeNavigation, 20);
		}
		function startFakeNavigation() {
			if (!isCancelled && !navigation.transition) {
				var currentEntry = navigation.currentEntry;
				currentEntry && null != currentEntry.url && navigation.navigate(currentEntry.url, {
					state: currentEntry.getState(),
					info: "react-transition",
					history: "replace"
				});
			}
		}
		if ("object" === typeof navigation) {
			var isCancelled = !1, pendingResolve = null;
			navigation.addEventListener("navigate", handleNavigate);
			navigation.addEventListener("navigatesuccess", handleNavigateComplete);
			navigation.addEventListener("navigateerror", handleNavigateComplete);
			setTimeout(startFakeNavigation, 100);
			return function() {
				isCancelled = !0;
				navigation.removeEventListener("navigate", handleNavigate);
				navigation.removeEventListener("navigatesuccess", handleNavigateComplete);
				navigation.removeEventListener("navigateerror", handleNavigateComplete);
				null !== pendingResolve && (pendingResolve(), pendingResolve = null);
			};
		}
	}
	function ReactDOMRoot(internalRoot) {
		this._internalRoot = internalRoot;
	}
	ReactDOMHydrationRoot.prototype.render = ReactDOMRoot.prototype.render = function(children) {
		var root = this._internalRoot;
		if (null === root) throw Error(formatProdErrorMessage(409));
		updateContainerImpl(root.current, requestUpdateLane(), children, root, null, null);
	};
	ReactDOMHydrationRoot.prototype.unmount = ReactDOMRoot.prototype.unmount = function() {
		var root = this._internalRoot;
		if (null !== root) {
			this._internalRoot = null;
			var container = root.containerInfo;
			updateContainerImpl(root.current, 2, null, root, null, null);
			flushSyncWork$1();
			container[internalContainerInstanceKey] = null;
		}
	};
	function ReactDOMHydrationRoot(internalRoot) {
		this._internalRoot = internalRoot;
	}
	ReactDOMHydrationRoot.prototype.unstable_scheduleHydration = function(target) {
		if (target) {
			var updatePriority = resolveUpdatePriority();
			target = {
				blockedOn: null,
				target,
				priority: updatePriority
			};
			for (var i = 0; i < queuedExplicitHydrationTargets.length && 0 !== updatePriority && updatePriority < queuedExplicitHydrationTargets[i].priority; i++);
			queuedExplicitHydrationTargets.splice(i, 0, target);
			0 === i && attemptExplicitHydrationTarget(target);
		}
	};
	var isomorphicReactPackageVersion$jscomp$inline_2043 = React.version;
	if ("19.3.1" !== isomorphicReactPackageVersion$jscomp$inline_2043) throw Error(formatProdErrorMessage(527, isomorphicReactPackageVersion$jscomp$inline_2043, "19.3.1"));
	ReactDOMSharedInternals.findDOMNode = function(componentOrElement) {
		var fiber = componentOrElement._reactInternals;
		if (void 0 === fiber) {
			if ("function" === typeof componentOrElement.render) throw Error(formatProdErrorMessage(188));
			componentOrElement = Object.keys(componentOrElement).join(",");
			throw Error(formatProdErrorMessage(268, componentOrElement));
		}
		componentOrElement = findCurrentFiberUsingSlowPath(fiber);
		componentOrElement = null !== componentOrElement ? findCurrentHostFiberImpl(componentOrElement) : null;
		componentOrElement = null === componentOrElement ? null : componentOrElement.stateNode;
		return componentOrElement;
	};
	var internals$jscomp$inline_2586 = {
		bundleType: 0,
		version: "19.3.1",
		rendererPackageName: "react-dom",
		currentDispatcherRef: ReactSharedInternals,
		reconcilerVersion: "19.3.1"
	};
	if ("undefined" !== typeof __REACT_DEVTOOLS_GLOBAL_HOOK__) {
		var hook$jscomp$inline_2587 = __REACT_DEVTOOLS_GLOBAL_HOOK__;
		if (!hook$jscomp$inline_2587.isDisabled && hook$jscomp$inline_2587.supportsFiber) try {
			rendererID = hook$jscomp$inline_2587.inject(internals$jscomp$inline_2586), injectedHook = hook$jscomp$inline_2587;
		} catch (err) {}
	}
	exports.createRoot = function(container, options) {
		if (!isValidContainer(container)) throw Error(formatProdErrorMessage(299));
		var isStrictMode = !1, identifierPrefix = "", onUncaughtError = defaultOnUncaughtError, onCaughtError = defaultOnCaughtError, onRecoverableError = defaultOnRecoverableError;
		null !== options && void 0 !== options && (!0 === options.unstable_strictMode && (isStrictMode = !0), void 0 !== options.identifierPrefix && (identifierPrefix = options.identifierPrefix), void 0 !== options.onUncaughtError && (onUncaughtError = options.onUncaughtError), void 0 !== options.onCaughtError && (onCaughtError = options.onCaughtError), void 0 !== options.onRecoverableError && (onRecoverableError = options.onRecoverableError));
		options = createFiberRoot(container, 1, !1, null, null, isStrictMode, identifierPrefix, null, onUncaughtError, onCaughtError, onRecoverableError, defaultOnDefaultTransitionIndicator);
		container[internalContainerInstanceKey] = options.current;
		listenToAllSupportedEvents(container);
		return new ReactDOMRoot(options);
	};
}));
// node_modules/react-dom/client.js
var require_client = /* @__PURE__ */ __commonJSMin(((exports, module) => {
	function checkDCE() {
		if (typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ === "undefined" || typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE !== "function") return;
		try {
			__REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(checkDCE);
		} catch (err) {
			console.error(err);
		}
	}
	checkDCE();
	module.exports = require_react_dom_client_production();
}));
// node_modules/react/cjs/react-jsx-runtime.production.js
/**
* @license React
* react-jsx-runtime.production.js
*
* Copyright (c) Meta Platforms, Inc. and affiliates.
*
* This source code is licensed under the MIT license found in the
* LICENSE file in the root directory of this source tree.
*/
var require_react_jsx_runtime_production = /* @__PURE__ */ __commonJSMin(((exports) => {
	var REACT_ELEMENT_TYPE = Symbol.for("react.transitional.element");
	var REACT_FRAGMENT_TYPE = Symbol.for("react.fragment");
	function jsxProd(type, config, maybeKey) {
		var key = null;
		void 0 !== maybeKey && (key = "" + maybeKey);
		void 0 !== config.key && (key = "" + config.key);
		if ("key" in config) {
			maybeKey = {};
			for (var propName in config) "key" !== propName && (maybeKey[propName] = config[propName]);
		} else maybeKey = config;
		config = maybeKey.ref;
		return {
			$$typeof: REACT_ELEMENT_TYPE,
			type,
			key,
			ref: void 0 !== config ? config : null,
			props: maybeKey
		};
	}
	exports.Fragment = REACT_FRAGMENT_TYPE;
	exports.jsx = jsxProd;
	exports.jsxs = jsxProd;
}));
// node_modules/react/jsx-runtime.js
var require_jsx_runtime = /* @__PURE__ */ __commonJSMin(((exports, module) => {
	module.exports = require_react_jsx_runtime_production();
}));
// src/components/AdSlot.tsx
var import_client = require_client();
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
/**
* Renders nothing by default and only shows a dashed "Ad" placeholder
* when the URL has `?ads=preview`. No ad network code.
*/
var AdSlot = ({ id }) => {
	if (!(typeof window !== "undefined" && new URLSearchParams(window.location.search).get("ads") === "preview")) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		"data-ad-slot": id,
		className: "my-4 w-full border-2 border-dashed border-[#8B6F4E] bg-[#2B1C12] px-4 py-5 text-center text-xs text-[#D4C5A9]",
		children: [
			"Ad (",
			id,
			")"
		]
	});
};
// src/lib/scoring.ts
var TIER_FEET = {
	common: 10,
	uncommon: 25,
	rare: 50,
	deep: 100,
	miss: 0
};
var TIER_LABELS = {
	common: "Common",
	uncommon: "Uncommon",
	rare: "Rare",
	deep: "Deep",
	miss: "Miss"
};
var DEPTH_LAYERS = [
	{
		name: "Topsoil",
		minFeet: 0,
		maxFeet: 39
	},
	{
		name: "Roots",
		minFeet: 40,
		maxFeet: 99
	},
	{
		name: "Burrow",
		minFeet: 100,
		maxFeet: 179
	},
	{
		name: "Bedrock",
		minFeet: 180,
		maxFeet: 279
	},
	{
		name: "The Vault",
		minFeet: 280,
		maxFeet: 399
	},
	{
		name: "Eyes Only",
		minFeet: 400,
		maxFeet: null
	}
];
function getFeetForTier(tier) {
	return TIER_FEET[tier] ?? 0;
}
function getDepthLayer(totalFeet) {
	if (totalFeet >= 400) return "Eyes Only";
	if (totalFeet >= 280) return "The Vault";
	if (totalFeet >= 180) return "Bedrock";
	if (totalFeet >= 100) return "Burrow";
	if (totalFeet >= 40) return "Roots";
	return "Topsoil";
}
/**
* Returns one common answer from the prompt to display as a hint on a miss/no-match.
*/
function getCommonHintAnswer(allAnswers) {
	return allAnswers.find((a) => a.tier === "common") ?? allAnswers[0] ?? null;
}
/**
* Counts how many answers exist in each tier for a prompt.
*/
function getTierCounts(allAnswers) {
	const counts = {
		common: 0,
		uncommon: 0,
		rare: 0,
		deep: 0
	};
	for (const ans of allAnswers) counts[ans.tier] = (counts[ans.tier] ?? 0) + 1;
	return counts;
}
/**
* Masks an answer text so only the first letter of each word (and digits) show,
* e.g. "Operation Midnight Climax" -> "O________ M_______ C_____"
*/
function maskAnswerText(text) {
	return text.split(" ").map((word) => {
		if (word.length <= 1) return word;
		let firstAlphaSeen = false;
		return word.split("").map((ch) => {
			if (/[0-9]/.test(ch)) return ch;
			if (/[a-zA-ZÀ-ÿ]/.test(ch)) {
				if (!firstAlphaSeen) {
					firstAlphaSeen = true;
					return ch;
				}
				return "_";
			}
			return ch;
		}).join("");
	}).join(" ");
}
/**
* Generates progressive dossier clues for a prompt (1 Common/Uncommon lead + 1 Deep/Rare lead)
* using only the verified answer facts and masked initials from the approved file.
*/
function getPromptClues(allAnswers) {
	return [allAnswers.find((a) => a.tier === "uncommon") ?? allAnswers.find((a) => a.tier === "common"), allAnswers.find((a) => a.tier === "deep") ?? allAnswers.find((a) => a.tier === "rare")].filter((a) => Boolean(a)).map((ans) => {
		let scrubbedFact = ans.fact;
		const words = ans.text.split(/\s+/).map((w) => w.replace(/[^a-zA-Z0-9]/g, "")).filter((w) => w.length >= 4);
		for (const w of words) {
			const regex = new RegExp(w, "gi");
			scrubbedFact = scrubbedFact.replace(regex, "███");
		}
		return {
			tierLabel: TIER_LABELS[ans.tier],
			feet: TIER_FEET[ans.tier],
			maskedName: maskAnswerText(ans.text),
			factHint: scrubbedFact
		};
	});
}
// src/config.ts
var LAUNCH_DATE = "2026-12-09";
var SITE_URL = "https://welles-carbert.github.io/Rabbit-hole/";
// src/lib/seed.ts
/**
* Deterministic PRNG: mulberry32
*/
function mulberry32(seed) {
	let a = seed >>> 0;
	return function() {
		a |= 0;
		a = a + 0x6d2b79f5 | 0;
		let t = Math.imul(a ^ a >>> 15, 1 | a);
		t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
		return ((t ^ t >>> 14) >>> 0) / 4294967296;
	};
}
/**
* Format a local Date as YYYY-MM-DD
*/
function getLocalDateKey(date = /* @__PURE__ */ new Date()) {
	return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}
/**
* Parse YYYY-MM-DD as local midnight timestamp
*/
function parseLocalMidnightToUTC(dateStr) {
	const [y, m, d] = dateStr.split("-").map(Number);
	return Date.UTC(y, m - 1, d);
}
/**
* File number N = (whole days between LAUNCH_DATE and the player's local date) + 1.
* A new file starts at local midnight.
*/
function getFileNumber(date = /* @__PURE__ */ new Date(), launchDateStr = LAUNCH_DATE) {
	const currentUTC = parseLocalMidnightToUTC(getLocalDateKey(date));
	const launchUTC = parseLocalMidnightToUTC(launchDateStr);
	const diffDays = Math.floor((currentUTC - launchUTC) / 864e5);
	return Math.max(1, diffDays + 1);
}
/**
* Deterministic seeded shuffle using Fisher-Yates + mulberry32(fileNumber)
*/
function getDailyPrompts(bank, fileNumber, count = 8) {
	const copy = [...bank];
	const rng = mulberry32(fileNumber);
	for (let i = copy.length - 1; i > 0; i--) {
		const j = Math.floor(rng() * (i + 1));
		const temp = copy[i];
		copy[i] = copy[j];
		copy[j] = temp;
	}
	return copy.slice(0, Math.min(count, copy.length));
}
/**
* Milliseconds remaining until next local midnight
*/
function getMsUntilNextLocalMidnight(now = /* @__PURE__ */ new Date()) {
	const nextMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 0, 0);
	return Math.max(0, nextMidnight.getTime() - now.getTime());
}
function formatCountdown(ms) {
	const totalSeconds = Math.floor(ms / 1e3);
	return [
		Math.floor(totalSeconds / 3600),
		Math.floor(totalSeconds % 3600 / 60),
		totalSeconds % 60
	].map((n) => String(n).padStart(2, "0")).join(":");
}
// src/lib/share.ts
var TIER_EMOJI = {
	miss: "⬜",
	common: "🟫",
	uncommon: "🟨",
	rare: "🟥",
	deep: "⬛"
};
function getEmojiForTier(tier) {
	return TIER_EMOJI[tier] ?? "⬜";
}
function buildShareText(result, siteUrl = SITE_URL) {
	const emojiRow = result.results.map((r) => getEmojiForTier(r.tier)).join("");
	return [
		`🐇 Rabbit Hole #${result.fileNumber}`,
		emojiRow,
		`${result.totalFeet} ft · ${result.layer}`,
		siteUrl
	].join("\n");
}
// src/components/Rabbit.tsx
/**
* Original 16x16 SVG pixel grid rabbit:
* White/cream rabbit (#F7F1E3) with inner ear shading (#D9B8A3),
* dark outline/shadow (#3A2718), and a dark eye (#1A1612).
* 3 distinct frames: idle, falling (ears straight up, body stretched), landed (crouched thud).
*/
var FRAMES = {
	idle: [
		"................",
		".....OO..OO.....",
		"....OWWOOWWO....",
		"....OWPOOWPO....",
		"....OWPOOWPO....",
		"....OWWOOWWO....",
		".....OOOOOO.....",
		"....OWWWWWWO....",
		"...OWWWWWWEYO...",
		"...OWWWWWWWWO...",
		"....OOOOOOOO....",
		"...OWWWWWWWWO...",
		"..OOOWWWWWWWWO..",
		"..OWOWWWWWWWWO..",
		"...OOWWWWWWOO...",
		"....OOOOOOOO...."
	],
	falling: [
		"....OO....OO....",
		"...OWWO..OWWO...",
		"...OWPO..OWPO...",
		"...OWPO..OWPO...",
		"...OWWO..OWWO...",
		"....OWO..OWO....",
		"....OOOOOOOO....",
		"...OWWWWWWWWO...",
		"...OWWWWWWEYO...",
		"....OWWWWWWO....",
		"....OWWWWWWO....",
		"...OWWWWWWWWO...",
		"...OWWO..OWWO...",
		"...OOO....OOO...",
		"................",
		"................"
	],
	landed: [
		"................",
		"................",
		"................",
		"...OOOO..OOOO...",
		"..OWWWOOOWWWO...",
		"..OWPPO..OWPPO..",
		"...OOOO..OOOO...",
		"...OWWWWWWWWO...",
		"..OWWWWWWWEYOO..",
		"..OWWWWWWWWWWO..",
		".OOOWWWWWWWWWOO.",
		".OWOWWWWWWWWWWO.",
		".OOWWWWWWWWWWWOO",
		"..OOOOOOOOOOOOO.",
		"................",
		"................"
	]
};
var PALETTE = {
	O: "#2A1B10",
	W: "#F7F1E3",
	P: "#D8A994",
	E: "#1A1612",
	Y: "#FFFFFF"
};
var DIRT_PARTICLES = [
	{
		dx: "-26px",
		dy: "-18px",
		color: "#8B5A2B"
	},
	{
		dx: "-16px",
		dy: "-28px",
		color: "#A06B3B"
	},
	{
		dx: "-8px",
		dy: "-14px",
		color: "#5C3D24"
	},
	{
		dx: "12px",
		dy: "-24px",
		color: "#8B5A2B"
	},
	{
		dx: "22px",
		dy: "-16px",
		color: "#D4C5A9"
	},
	{
		dx: "28px",
		dy: "-8px",
		color: "#5C3D24"
	}
];
var Rabbit = ({ pose = "idle", size = 64, className = "", showDirtBurst = false }) => {
	const grid = FRAMES[pose];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: `relative inline-flex items-center justify-center select-none ${pose === "landed" ? "animate-rabbit-thud" : ""} ${className}`,
		style: {
			width: size,
			height: size
		},
		children: [showDirtBurst && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "pointer-events-none absolute inset-0 flex items-end justify-center",
			"aria-hidden": "true",
			children: DIRT_PARTICLES.map((p, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "animate-dirt-particle absolute bottom-1 h-2 w-2",
				style: {
					backgroundColor: p.color,
					"--dx": p.dx,
					"--dy": p.dy
				}
			}, idx))
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("svg", {
			viewBox: "0 0 16 16",
			width: size,
			height: size,
			shapeRendering: "crispEdges",
			role: "img",
			"aria-label": `Pixel rabbit (${pose})`,
			children: grid.map((row, y) => row.split("").map((cell, x) => {
				const fill = PALETTE[cell];
				if (!fill) return null;
				return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
					x,
					y,
					width: 1,
					height: 1,
					fill
				}, `${x}-${y}`);
			}))
		})]
	});
};
// src/components/Tunnel.tsx
/**
* Purely decorative 12x12 pixel SVG wall artifacts:
* manila folder with black redaction bars, cassette tape,
* rusty key, old light bulb, rolled map, coil.
*/
var PixelArtifact = ({ kind }) => {
	switch (kind) {
		case "folder": return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
			viewBox: "0 0 12 12",
			width: 28,
			height: 28,
			shapeRendering: "crispEdges",
			"aria-hidden": "true",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
					x: 1,
					y: 2,
					width: 4,
					height: 1,
					fill: "#D9A441"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
					x: 1,
					y: 3,
					width: 10,
					height: 7,
					fill: "#E6B85C"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
					x: 2,
					y: 5,
					width: 7,
					height: 1,
					fill: "#1A1612"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
					x: 2,
					y: 7,
					width: 5,
					height: 1,
					fill: "#1A1612"
				})
			]
		});
		case "cassette": return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
			viewBox: "0 0 12 12",
			width: 28,
			height: 28,
			shapeRendering: "crispEdges",
			"aria-hidden": "true",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
					x: 1,
					y: 3,
					width: 10,
					height: 6,
					fill: "#2B2B2E"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
					x: 2,
					y: 4,
					width: 8,
					height: 2,
					fill: "#C0392B"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
					x: 3,
					y: 6,
					width: 2,
					height: 2,
					fill: "#F4EBD9"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
					x: 7,
					y: 6,
					width: 2,
					height: 2,
					fill: "#F4EBD9"
				})
			]
		});
		case "key": return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
			viewBox: "0 0 12 12",
			width: 28,
			height: 28,
			shapeRendering: "crispEdges",
			"aria-hidden": "true",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
					x: 1,
					y: 4,
					width: 3,
					height: 4,
					fill: "#A65E2E"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
					x: 2,
					y: 5,
					width: 1,
					height: 2,
					fill: "#2A1B10"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
					x: 4,
					y: 5,
					width: 7,
					height: 1,
					fill: "#A65E2E"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
					x: 8,
					y: 6,
					width: 1,
					height: 2,
					fill: "#A65E2E"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
					x: 10,
					y: 6,
					width: 1,
					height: 2,
					fill: "#A65E2E"
				})
			]
		});
		case "bulb": return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
			viewBox: "0 0 12 12",
			width: 28,
			height: 28,
			shapeRendering: "crispEdges",
			"aria-hidden": "true",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
					x: 4,
					y: 2,
					width: 4,
					height: 5,
					fill: "#E6C96C"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
					x: 3,
					y: 3,
					width: 6,
					height: 3,
					fill: "#E6C96C"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
					x: 5,
					y: 4,
					width: 2,
					height: 2,
					fill: "#FFF5C0"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
					x: 4,
					y: 7,
					width: 4,
					height: 2,
					fill: "#7E8287"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
					x: 5,
					y: 9,
					width: 2,
					height: 1,
					fill: "#3A3B3E"
				})
			]
		});
		case "map": return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
			viewBox: "0 0 12 12",
			width: 28,
			height: 28,
			shapeRendering: "crispEdges",
			"aria-hidden": "true",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
					x: 2,
					y: 4,
					width: 8,
					height: 4,
					fill: "#E5D3B3"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
					x: 1,
					y: 4,
					width: 1,
					height: 4,
					fill: "#B89F72"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
					x: 10,
					y: 4,
					width: 1,
					height: 4,
					fill: "#B89F72"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
					x: 5,
					y: 4,
					width: 2,
					height: 4,
					fill: "#C0392B"
				})
			]
		});
		case "coil": return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
			viewBox: "0 0 12 12",
			width: 28,
			height: 28,
			shapeRendering: "crispEdges",
			"aria-hidden": "true",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
					x: 3,
					y: 2,
					width: 6,
					height: 1,
					fill: "#B87333"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
					x: 2,
					y: 4,
					width: 8,
					height: 1,
					fill: "#B87333"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
					x: 3,
					y: 6,
					width: 6,
					height: 1,
					fill: "#B87333"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
					x: 2,
					y: 8,
					width: 8,
					height: 1,
					fill: "#B87333"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
					x: 5,
					y: 2,
					width: 2,
					height: 8,
					fill: "#6E5A4F"
				})
			]
		});
	}
};
var WALL_ARTIFACTS = [
	{
		kind: "folder",
		side: "left",
		depthFt: 20,
		label: "Redacted Folder"
	},
	{
		kind: "bulb",
		side: "right",
		depthFt: 70,
		label: "Old Light Bulb"
	},
	{
		kind: "key",
		side: "left",
		depthFt: 140,
		label: "Rusty Key"
	},
	{
		kind: "cassette",
		side: "right",
		depthFt: 230,
		label: "Cassette Tape"
	},
	{
		kind: "map",
		side: "left",
		depthFt: 340,
		label: "Rolled Map"
	},
	{
		kind: "coil",
		side: "right",
		depthFt: 450,
		label: "Copper Coil"
	}
];
var LAYER_STOPS = [
	0,
	40,
	100,
	180,
	280,
	400,
	520
];
function getLayerProgressFraction(totalFeet) {
	if (totalFeet <= 0) return 0;
	const segments = LAYER_STOPS.length - 1;
	for (let i = 0; i < segments; i++) {
		const start = LAYER_STOPS[i];
		const end = LAYER_STOPS[i + 1];
		if (totalFeet < end) {
			const within = (totalFeet - start) / (end - start);
			return (i + within) / segments;
		}
	}
	return 1;
}
function getLayerTheme(totalFeet) {
	if (totalFeet >= 400) return {
		wallBg: "#111114",
		shaftBg: "#0A0A0D",
		stoneAccent: "#2A2B32",
		isVault: true
	};
	if (totalFeet >= 280) return {
		wallBg: "#1D1E22",
		shaftBg: "#131417",
		stoneAccent: "#363840",
		isVault: true
	};
	if (totalFeet >= 180) return {
		wallBg: "#343438",
		shaftBg: "#232326",
		stoneAccent: "#4E4E54",
		isVault: false
	};
	if (totalFeet >= 100) return {
		wallBg: "#311F13",
		shaftBg: "#1E120A",
		stoneAccent: "#4B301E",
		isVault: false
	};
	if (totalFeet >= 40) return {
		wallBg: "#442C1A",
		shaftBg: "#28190E",
		stoneAccent: "#634027",
		isVault: false
	};
	return {
		wallBg: "#5C3D24",
		shaftBg: "#362213",
		stoneAccent: "#7A5232",
		isVault: false
	};
}
var Tunnel = ({ totalFeet, pose, showDirtBurst = false, compact = false }) => {
	const layerName = getDepthLayer(totalFeet);
	const theme = getLayerTheme(totalFeet);
	const leftArtifact = WALL_ARTIFACTS.filter((a) => a.side === "left").find((a) => Math.abs(a.depthFt - totalFeet) <= 160) ?? WALL_ARTIFACTS[0];
	const rightArtifact = WALL_ARTIFACTS.filter((a) => a.side === "right").find((a) => Math.abs(a.depthFt - totalFeet) <= 160) ?? WALL_ARTIFACTS[1];
	const strataShift = totalFeet * .6 % 24;
	const progressFraction = getLayerProgressFraction(totalFeet);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "w-full space-y-2",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: `relative w-full overflow-hidden border-2 border-[#1A1612] ${compact ? "h-32" : "h-40"} transition-colors duration-500`,
			style: { backgroundColor: theme.wallBg },
			"aria-label": `Tunnel depth: ${totalFeet} ft, Layer: ${layerName}`,
			children: [
				totalFeet < 40 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "absolute inset-x-0 top-0 h-2.5 bg-[#4A5D23] border-b-2 border-[#2A1B10]",
					"aria-hidden": "true"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "absolute inset-y-0 left-0 w-1/4 border-r-2 border-[#1A1612] flex flex-col justify-between p-2",
					style: { backgroundColor: theme.wallBg },
					"aria-hidden": "true",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "w-full h-full relative transition-transform duration-500",
						style: { transform: `translateY(-${strataShift}px)` },
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "w-3 h-2 mb-3 opacity-60",
								style: { backgroundColor: theme.stoneAccent }
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "my-auto flex items-center justify-center opacity-85",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PixelArtifact, { kind: leftArtifact.kind })
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "w-4 h-2 mt-4 ml-auto opacity-60",
								style: { backgroundColor: theme.stoneAccent }
							})
						]
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "absolute inset-y-0 left-1/4 right-1/4 flex flex-col items-center justify-between py-2.5 px-2",
					style: { backgroundColor: theme.shaftBg },
					children: [
						theme.isVault && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "pointer-events-none absolute inset-2 border border-[#363840] opacity-35 flex flex-col justify-between p-1.5",
							"aria-hidden": "true",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex justify-between",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "w-1.5 h-1.5 bg-[#7E8287]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "w-1.5 h-1.5 bg-[#7E8287]" })]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "mx-auto w-6 h-6 border-2 border-[#7E8287]" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex justify-between",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "w-1.5 h-1.5 bg-[#7E8287]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "w-1.5 h-1.5 bg-[#7E8287]" })]
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "z-10 flex items-center justify-center gap-1 text-[8px] sm:text-[10px] font-pixel tracking-tight text-[#F4EBD9] tabular-nums whitespace-nowrap",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [totalFeet, " FT"] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									"aria-hidden": "true",
									children: "·"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-[#E6B85C]",
									children: layerName.toUpperCase()
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: `z-10 transition-transform duration-500 ${pose === "falling" ? "translate-y-2" : "translate-y-0"}`,
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Rabbit, {
								pose,
								size: compact ? 52 : 60,
								showDirtBurst
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "z-10 w-4/5 h-1.5 border border-[#1A1612]",
							style: { backgroundColor: theme.stoneAccent },
							"aria-hidden": "true"
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "absolute inset-y-0 right-0 w-1/4 border-l-2 border-[#1A1612] flex flex-col justify-between p-2",
					style: { backgroundColor: theme.wallBg },
					"aria-hidden": "true",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "w-full h-full relative transition-transform duration-500",
						style: { transform: `translateY(-${strataShift}px)` },
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "w-4 h-2 mb-4 ml-auto opacity-60",
								style: { backgroundColor: theme.stoneAccent }
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "my-auto flex items-center justify-center opacity-85",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PixelArtifact, { kind: rightArtifact.kind })
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "w-3 h-2 mt-3 opacity-60",
								style: { backgroundColor: theme.stoneAccent }
							})
						]
					})
				})
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "border-2 border-[#1A1612] bg-[#2B1C12] p-1.5 sm:p-2 text-[#D4C5A9]",
			"aria-label": "Depth layer progression",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "relative h-2.5 w-full border border-[#1A1612] bg-[#1A1612] overflow-hidden mb-1.5",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "h-full bg-[#E6B85C] transition-transform duration-500 origin-left",
					style: { transform: `scaleX(${progressFraction})` }
				})
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid grid-cols-6 gap-0.5 text-center tabular-nums",
				children: DEPTH_LAYERS.map((l) => {
					const isActive = l.name === layerName;
					const isReached = totalFeet >= l.minFeet;
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: `flex flex-col items-center justify-between px-0.5 py-1 ${isActive ? "bg-[#C0392B] text-[#F4EBD9] font-bold" : isReached ? "text-[#E6B85C] font-semibold" : "text-[#8B6F4E]"}`,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-[9px] sm:text-[10px] leading-[1.15] break-normal",
							children: l.name
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "text-[8px] sm:text-[9px] opacity-80 mt-0.5",
							children: [l.minFeet, "ft"]
						})]
					}, l.name);
				})
			})]
		})]
	});
};
// src/components/EndScreen.tsx
var EndScreen = ({ result, stats, onReplayPractice, isPracticeRun = false }) => {
	const [copiedToast, setCopiedToast] = (0, import_react.useState)(false);
	const [countdown, setCountdown] = (0, import_react.useState)(() => formatCountdown(getMsUntilNextLocalMidnight()));
	const tierBreakdown = (0, import_react.useMemo)(() => {
		const counts = {
			common: 0,
			uncommon: 0,
			rare: 0,
			deep: 0,
			miss: 0
		};
		for (const r of result.results) counts[r.tier] = (counts[r.tier] ?? 0) + 1;
		return counts;
	}, [result.results]);
	(0, import_react.useEffect)(() => {
		const timer = window.setInterval(() => {
			setCountdown(formatCountdown(getMsUntilNextLocalMidnight()));
		}, 1e3);
		return () => window.clearInterval(timer);
	}, []);
	const handleShare = async () => {
		const shareText = buildShareText(result);
		if (typeof window !== "undefined" && window.matchMedia("(max-width: 640px)").matches && typeof navigator !== "undefined" && typeof navigator.share === "function") try {
			await navigator.share({ text: shareText });
			return;
		} catch {}
		try {
			await navigator.clipboard.writeText(shareText);
			setCopiedToast(true);
			window.setTimeout(() => setCopiedToast(false), 2400);
		} catch {
			const textarea = document.createElement("textarea");
			textarea.value = shareText;
			document.body.appendChild(textarea);
			textarea.select();
			document.execCommand("copy");
			document.body.removeChild(textarea);
			setCopiedToast(true);
			window.setTimeout(() => setCopiedToast(false), 2400);
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "w-full space-y-5",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "border-2 border-[#1A1612] bg-[#F4EBD9] p-4 text-[#1A1612] shadow-[4px_4px_0px_#1A1612]",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "text-xs font-semibold text-[#5C3D24] mb-1",
						children: isPracticeRun ? `File #${result.fileNumber} Practice Dig` : `File #${result.fileNumber} Complete`
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
						className: "font-pixel text-lg sm:text-xl leading-snug text-[#1A1612] mb-3 tabular-nums",
						children: [
							result.totalFeet,
							" ft — ",
							result.layer
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tunnel, {
						totalFeet: result.totalFeet,
						pose: "idle",
						compact: true
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-3 grid grid-cols-5 gap-1 sm:gap-1.5 text-center text-[11px] tabular-nums",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "border border-[#1A1612] bg-[#6E492D] text-[#F4EBD9] px-0.5 py-1.5 sm:p-1.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "font-pixel text-xs",
									children: tierBreakdown.common
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-[9px] sm:text-[10px]",
									children: "Common"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "border border-[#1A1612] bg-[#B8860B] text-[#1A1612] px-0.5 py-1.5 sm:p-1.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "font-pixel text-xs",
									children: tierBreakdown.uncommon
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-[9px] sm:text-[10px] font-semibold",
									children: "Uncommon"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "border border-[#1A1612] bg-[#C0392B] text-[#F4EBD9] px-0.5 py-1.5 sm:p-1.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "font-pixel text-xs",
									children: tierBreakdown.rare
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-[9px] sm:text-[10px]",
									children: "Rare"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "border border-[#1A1612] bg-[#1A1612] text-[#F4EBD9] px-0.5 py-1.5 sm:p-1.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "font-pixel text-xs",
									children: tierBreakdown.deep
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-[9px] sm:text-[10px]",
									children: "Deep"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "border border-[#1A1612] bg-[#D4C5A9] text-[#1A1612] px-0.5 py-1.5 sm:p-1.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "font-pixel text-xs",
									children: tierBreakdown.miss
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-[9px] sm:text-[10px]",
									children: "Miss"
								})]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-4 flex flex-col gap-2.5",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: handleShare,
								className: "w-full min-h-[48px] border-2 border-[#1A1612] bg-[#C0392B] px-5 py-3 font-pixel text-xs text-[#F4EBD9] shadow-[3px_3px_0px_#1A1612] hover:bg-[#A52F23] active:translate-y-0.5 cursor-pointer whitespace-nowrap",
								children: copiedToast ? "Copied!" : "Share"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: onReplayPractice,
								className: "w-full min-h-[44px] border-2 border-[#1A1612] bg-[#E8DCC4] px-4 py-2.5 font-pixel text-[10px] text-[#1A1612] shadow-[3px_3px_0px_#1A1612] hover:bg-[#D4C5A9] active:translate-y-0.5 cursor-pointer whitespace-nowrap",
								children: "Replay Same File"
							}),
							copiedToast && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								role: "status",
								"aria-live": "polite",
								className: "text-center text-xs font-bold text-[#3B5E2B]",
								children: "Copied result to clipboard!"
							})
						]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "border-2 border-[#1A1612] bg-[#F4EBD9] p-4 text-[#1A1612] shadow-[4px_4px_0px_#1A1612]",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
					className: "font-pixel text-xs text-[#1A1612] mb-3 uppercase",
					children: [
						"File #",
						result.fileNumber,
						" Log"
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "divide-y divide-[#D4C5A9]",
					children: result.results.map((item, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "py-2.5 flex items-start justify-between gap-3 text-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "min-w-0 flex-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "text-xs text-[#5C3D24] leading-snug",
								children: [
									idx + 1,
									". ",
									item.promptText
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "font-bold text-[#1A1612] mt-0.5 truncate",
								children: item.matchedAnswer ? item.matchedAnswer.text : item.timedOut ? "Time's up" : item.playerInput ? `"${item.playerInput}" (Miss)` : "Skipped (Miss)"
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "shrink-0 text-right tabular-nums",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "font-pixel text-xs text-[#1A1612]",
								children: [
									"+",
									item.feet,
									" ft"
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "text-[11px] font-semibold text-[#5C3D24]",
								children: TIER_LABELS[item.tier]
							})]
						})]
					}, `${item.promptId}-${idx}`))
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "border-2 border-[#1A1612] bg-[#2B1C12] p-4 text-[#F4EBD9] shadow-[4px_4px_0px_#1A1612]",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						className: "font-pixel text-xs text-[#E6B85C] mb-3 uppercase",
						children: "Digger Record"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid grid-cols-2 sm:grid-cols-4 gap-3 text-center",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "border border-[#5C3D24] bg-[#21150D] p-2.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "font-pixel text-base text-[#F4EBD9] tabular-nums",
									children: stats.currentStreak
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-[11px] text-[#D4C5A9] mt-1",
									children: "Current Streak"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "border border-[#5C3D24] bg-[#21150D] p-2.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "font-pixel text-base text-[#F4EBD9] tabular-nums",
									children: stats.bestStreak
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-[11px] text-[#D4C5A9] mt-1",
									children: "Best Streak"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "border border-[#5C3D24] bg-[#21150D] p-2.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "font-pixel text-base text-[#F4EBD9] tabular-nums",
									children: stats.gamesPlayed
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-[11px] text-[#D4C5A9] mt-1",
									children: "Games Played"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "border border-[#5C3D24] bg-[#21150D] p-2.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "font-pixel text-base text-[#E6B85C] tabular-nums",
									children: [stats.deepestDigEver, " ft"]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-[11px] text-[#D4C5A9] mt-1",
									children: "Deepest Dig"
								})]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-4 border-t border-[#5C3D24] pt-3 flex items-center justify-between text-xs",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-[#D4C5A9]",
							children: "Next file unlocks in"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "font-pixel text-xs text-[#E6B85C] tabular-nums",
							children: countdown
						})]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AdSlot, { id: "end-screen-below-stats" })
		]
	});
};
// src/components/HowToPlayModal.tsx
var HowToPlayModal = ({ isOpen, onClose }) => {
	if (!isOpen) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 overflow-y-auto",
		role: "dialog",
		"aria-modal": "true",
		"aria-labelledby": "how-to-play-title",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "w-full max-w-[440px] border-2 border-[#1A1612] bg-[#F4EBD9] p-5 text-[#1A1612] shadow-[6px_6px_0px_#1A1612] my-auto",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center justify-between border-b-2 border-[#1A1612] pb-3 mb-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						id: "how-to-play-title",
						className: "font-pixel text-sm text-[#1A1612]",
						children: "How to Play"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: onClose,
						"aria-label": "Close How to Play",
						className: "min-h-[44px] min-w-[44px] border-2 border-[#1A1612] bg-[#D4C5A9] font-pixel text-xs text-[#1A1612] hover:bg-[#C5B393] cursor-pointer",
						children: "X"
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ol", {
					className: "space-y-2.5 text-sm leading-snug mb-5 list-decimal list-inside font-medium",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Read the daily file:" }),
							" Each round has ",
							8,
							" ",
							"prompts asking you to “Name a ___” in",
							" ",
							45,
							" seconds each."
						] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Dig deeper with niche answers:" }), " Any right answer counts, but rarer answers drop your rabbit much further down the shaft."] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Collect the receipts:" }), " Every answer comes with a verified fact and source link. Reach the deepest layer you can."] })
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mb-5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						className: "font-pixel text-[11px] text-[#5C3D24] mb-2 uppercase",
						children: "Answer Tiers & Depth"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
						className: "w-full border-2 border-[#1A1612] text-left text-xs tabular-nums",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", {
							className: "bg-[#D4C5A9] border-b-2 border-[#1A1612]",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "py-1.5 px-2.5 font-bold",
								children: "Tier"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "py-1.5 px-2.5 font-bold text-right",
								children: "Feet Dropped"
							})] })
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tbody", {
							className: "divide-y divide-[#D4C5A9] bg-[#FFFDF9]",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "py-1.5 px-2.5 font-semibold",
									children: "Common"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "py-1.5 px-2.5 text-right font-pixel text-[10px]",
									children: "+10 ft"
								})] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "py-1.5 px-2.5 font-semibold",
									children: "Uncommon"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "py-1.5 px-2.5 text-right font-pixel text-[10px]",
									children: "+25 ft"
								})] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "py-1.5 px-2.5 font-semibold text-[#C0392B]",
									children: "Rare"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "py-1.5 px-2.5 text-right font-pixel text-[10px]",
									children: "+50 ft"
								})] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "py-1.5 px-2.5 font-bold",
									children: "Deep"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "py-1.5 px-2.5 text-right font-pixel text-[10px]",
									children: "+100 ft"
								})] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "py-1.5 px-2.5 text-[#5C3D24]",
									children: "Miss / Skip"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "py-1.5 px-2.5 text-right font-pixel text-[10px]",
									children: "0 ft"
								})] })
							]
						})]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mb-5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						className: "font-pixel text-[11px] text-[#5C3D24] mb-2 uppercase",
						children: "Depth Layers"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "grid grid-cols-2 gap-1.5 text-xs tabular-nums",
						children: DEPTH_LAYERS.map((layer) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "border border-[#1A1612] bg-[#E8DCC4] px-2.5 py-1.5 flex items-center justify-between",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "font-bold",
								children: layer.name
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-[11px] text-[#5C3D24]",
								children: layer.maxFeet !== null ? `${layer.minFeet}–${layer.maxFeet} ft` : `${layer.minFeet}+ ft`
							})]
						}, layer.name))
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: onClose,
					className: "w-full min-h-[44px] border-2 border-[#1A1612] bg-[#C0392B] px-4 py-2.5 font-pixel text-xs text-[#F4EBD9] shadow-[3px_3px_0px_#1A1612] hover:bg-[#A52F23] cursor-pointer whitespace-nowrap",
					children: "Got it"
				})
			]
		})
	});
};
// src/lib/match.ts
var STOP_WORDS = /* @__PURE__ */ new Set([
	"the",
	"a",
	"an",
	"of",
	"in",
	"on",
	"for",
	"to",
	"and",
	"or",
	"with",
	"by",
	"at",
	"from",
	"that",
	"was",
	"is",
	"are",
	"our",
	"we",
	"only",
	"use",
	"project",
	"operation",
	"scandal",
	"affair",
	"program",
	"club",
	"group"
]);
/**
* Normalize both input and candidates:
* lowercase -> strip accents -> replace & with "and" -> remove all characters
* except letters, digits and spaces -> collapse spaces -> trim ->
* remove a leading "the ", "a " or "an ".
*/
function normalizeText(raw) {
	return raw.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/&/g, " and ").replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim().replace(/^(the|a|an)\s+/i, "").trim();
}
function getSignificantTokens(normalized) {
	const allTokens = normalized.split(" ").filter(Boolean);
	const sig = allTokens.filter((t) => !STOP_WORDS.has(t) && t.length >= 2);
	return sig.length > 0 ? sig : allTokens;
}
function levenshteinDistance(a, b) {
	const m = a.length;
	const n = b.length;
	if (m === 0) return n;
	if (n === 0) return m;
	const dp = Array.from({ length: n + 1 }, (_, i) => i);
	for (let i = 1; i <= m; i++) {
		let prev = dp[0];
		dp[0] = i;
		for (let j = 1; j <= n; j++) {
			const temp = dp[j];
			const cost = a[i - 1] === b[j - 1] ? 0 : 1;
			dp[j] = Math.min(dp[j] + 1, dp[j - 1] + 1, prev + cost);
			prev = temp;
		}
	}
	return dp[n];
}
function allowedFuzzyDistance(candidateLength) {
	if (candidateLength <= 4) return 0;
	if (candidateLength <= 8) return 1;
	return 2;
}
function matchAnswer(input, answers) {
	const normInput = normalizeText(input);
	if (normInput.length < 3) return { status: "none" };
	for (const answer of answers) {
		const candidates = [answer.text, ...answer.aliases ?? []];
		for (const candidate of candidates) {
			const normCandidate = normalizeText(candidate);
			if (normCandidate.length > 0 && normInput === normCandidate) return {
				status: "exact",
				answer
			};
		}
	}
	for (const answer of answers) {
		if (!answer.keywords) continue;
		for (const kwSet of answer.keywords) {
			if (kwSet.length === 0) continue;
			if (kwSet.every((kw) => {
				const normKw = normalizeText(kw);
				return normKw.length > 0 && normInput.includes(normKw);
			})) return {
				status: "keywords",
				answer
			};
		}
	}
	const inputTokens = new Set(normInput.split(" ").filter(Boolean));
	const tokenContainedMatches = [];
	for (const answer of answers) {
		const candidates = [answer.text, ...answer.aliases ?? []];
		let matchedByTokens = false;
		for (const candidate of candidates) {
			const normCandidate = normalizeText(candidate);
			if (!normCandidate || normCandidate.length < 4) continue;
			const candidateWords = normCandidate.split(" ").filter(Boolean);
			if (candidateWords.length >= 1 && normCandidate.length >= 4 && candidateWords.every((w) => inputTokens.has(w))) {
				matchedByTokens = true;
				break;
			}
			const sigCandidateTokens = getSignificantTokens(normCandidate);
			if (sigCandidateTokens.length >= 1 && sigCandidateTokens.join("").length >= 4 && sigCandidateTokens.every((t) => inputTokens.has(t))) {
				matchedByTokens = true;
				break;
			}
		}
		if (matchedByTokens) tokenContainedMatches.push(answer);
	}
	if (tokenContainedMatches.length === 1) return {
		status: "exact",
		answer: tokenContainedMatches[0]
	};
	const fuzzyMatches = [];
	const normInputSig = getSignificantTokens(normInput).join(" ");
	for (const answer of answers) {
		const candidates = [answer.text, ...answer.aliases ?? []];
		let answerMatchedFuzzy = false;
		for (const candidate of candidates) {
			const normCandidate = normalizeText(candidate);
			if (!normCandidate) continue;
			const maxDist = allowedFuzzyDistance(normCandidate.length);
			if (maxDist > 0) {
				if (levenshteinDistance(normInput, normCandidate) <= maxDist) {
					answerMatchedFuzzy = true;
					break;
				}
			}
			const sigCand = getSignificantTokens(normCandidate).join(" ");
			const sigMaxDist = allowedFuzzyDistance(sigCand.length);
			if (sigMaxDist > 0 && normInputSig.length >= 4) {
				if (levenshteinDistance(normInputSig, sigCand) <= sigMaxDist) {
					answerMatchedFuzzy = true;
					break;
				}
			}
		}
		if (answerMatchedFuzzy) fuzzyMatches.push(answer);
	}
	if (fuzzyMatches.length === 1) return {
		status: "fuzzy",
		answer: fuzzyMatches[0]
	};
	return { status: "none" };
}
// src/lib/storage.ts
var STATS_KEY = "rabbithole_stats_v1";
var TODAY_RESULT_KEY = "rabbithole_daily_result_v1";
var PENDING_SUGGESTIONS_KEY = "pendingSuggestions";
var TELEMETRY_LOG_KEY = "rabbithole_telemetry_log_v1";
var MUTE_KEY = "rabbithole_muted_v1";
var DEFAULT_STATS = {
	currentStreak: 0,
	bestStreak: 0,
	gamesPlayed: 0,
	deepestDigEver: 0,
	lastCompletedDateKey: null,
	lastCompletedFileNumber: null
};
function loadPlayerStats() {
	try {
		const raw = localStorage.getItem(STATS_KEY);
		if (!raw) return { ...DEFAULT_STATS };
		const parsed = JSON.parse(raw);
		return {
			currentStreak: typeof parsed.currentStreak === "number" ? parsed.currentStreak : 0,
			bestStreak: typeof parsed.bestStreak === "number" ? parsed.bestStreak : 0,
			gamesPlayed: typeof parsed.gamesPlayed === "number" ? parsed.gamesPlayed : 0,
			deepestDigEver: typeof parsed.deepestDigEver === "number" ? parsed.deepestDigEver : 0,
			lastCompletedDateKey: typeof parsed.lastCompletedDateKey === "string" ? parsed.lastCompletedDateKey : null,
			lastCompletedFileNumber: typeof parsed.lastCompletedFileNumber === "number" ? parsed.lastCompletedFileNumber : null
		};
	} catch {
		return { ...DEFAULT_STATS };
	}
}
function savePlayerStats(stats) {
	try {
		localStorage.setItem(STATS_KEY, JSON.stringify(stats));
	} catch {}
}
function isPreviousDayKey(prevKey, currentKey) {
	const [py, pm, pd] = prevKey.split("-").map(Number);
	const [cy, cm, cd] = currentKey.split("-").map(Number);
	const prevUTC = Date.UTC(py, pm - 1, pd);
	return Date.UTC(cy, cm - 1, cd) - prevUTC === 864e5;
}
function recordCompletedRound(result) {
	const current = loadPlayerStats();
	if (current.lastCompletedDateKey === result.dateKey) {
		saveDailyResult(result);
		return current;
	}
	let nextStreak = 1;
	if (current.lastCompletedDateKey && isPreviousDayKey(current.lastCompletedDateKey, result.dateKey)) nextStreak = current.currentStreak + 1;
	const updated = {
		currentStreak: nextStreak,
		bestStreak: Math.max(current.bestStreak, nextStreak),
		gamesPlayed: current.gamesPlayed + 1,
		deepestDigEver: Math.max(current.deepestDigEver, result.totalFeet),
		lastCompletedDateKey: result.dateKey,
		lastCompletedFileNumber: result.fileNumber
	};
	savePlayerStats(updated);
	saveDailyResult(result);
	return updated;
}
function loadDailyResult(dateKey) {
	try {
		const raw = localStorage.getItem(TODAY_RESULT_KEY);
		if (!raw) return null;
		const parsed = JSON.parse(raw);
		if (parsed && parsed.dateKey === dateKey && Array.isArray(parsed.results)) return parsed;
		return null;
	} catch {
		return null;
	}
}
function saveDailyResult(result) {
	try {
		localStorage.setItem(TODAY_RESULT_KEY, JSON.stringify(result));
	} catch {}
}
/**
* Unmatched inputs are saved to localStorage under `pendingSuggestions`
* (prompt id + input text + date) for future review. No network calls.
*/
function savePendingSuggestion(promptId, inputText, date) {
	const trimmed = inputText.trim();
	if (!trimmed) return;
	try {
		const existingRaw = localStorage.getItem(PENDING_SUGGESTIONS_KEY);
		const list = existingRaw ? JSON.parse(existingRaw) : [];
		const safeList = Array.isArray(list) ? list : [];
		if (!safeList.some((item) => item.promptId === promptId && item.inputText.toLowerCase() === trimmed.toLowerCase() && item.date === date)) {
			safeList.push({
				promptId,
				inputText: trimmed,
				date
			});
			localStorage.setItem(PENDING_SUGGESTIONS_KEY, JSON.stringify(safeList));
		}
	} catch {}
}
function loadMutedPreference() {
	try {
		const raw = localStorage.getItem(MUTE_KEY);
		if (raw === null) return true;
		return raw === "true";
	} catch {
		return true;
	}
}
function saveMutedPreference(muted) {
	try {
		localStorage.setItem(MUTE_KEY, String(muted));
	} catch {}
}
function recordAnswerTelemetry(event) {
	try {
		const raw = localStorage.getItem(TELEMETRY_LOG_KEY);
		const list = raw ? JSON.parse(raw) : [];
		const safeList = Array.isArray(list) ? list : [];
		safeList.push({
			...event,
			timestamp: (/* @__PURE__ */ new Date()).toISOString()
		});
		localStorage.setItem(TELEMETRY_LOG_KEY, JSON.stringify(safeList));
	} catch {}
}
// src/components/PromptCard.tsx
var PromptCard = ({ prompt, promptIndex, todayDateKey, onResolved }) => {
	const [inputVal, setInputVal] = (0, import_react.useState)("");
	const [fuzzyCandidate, setFuzzyCandidate] = (0, import_react.useState)(null);
	const [remainingMs, setRemainingMs] = (0, import_react.useState)(45e3);
	const [triedGuesses, setTriedGuesses] = (0, import_react.useState)([]);
	const [shakeTrigger, setShakeTrigger] = (0, import_react.useState)(false);
	const [clueLevel, setClueLevel] = (0, import_react.useState)(0);
	const inputRef = (0, import_react.useRef)(null);
	const resolvedRef = (0, import_react.useRef)(false);
	const latestInputRef = (0, import_react.useRef)("");
	const lastSubmittedGuessRef = (0, import_react.useRef)("");
	const pausedForFuzzyRef = (0, import_react.useRef)(false);
	const tierCounts = (0, import_react.useMemo)(() => getTierCounts(prompt.answers), [prompt.answers]);
	const clues = (0, import_react.useMemo)(() => getPromptClues(prompt.answers), [prompt.answers]);
	(0, import_react.useEffect)(() => {
		latestInputRef.current = inputVal;
	}, [inputVal]);
	(0, import_react.useEffect)(() => {
		pausedForFuzzyRef.current = Boolean(fuzzyCandidate);
	}, [fuzzyCandidate]);
	(0, import_react.useEffect)(() => {
		if (!fuzzyCandidate) inputRef.current?.focus();
	}, [
		prompt.id,
		fuzzyCandidate,
		triedGuesses.length
	]);
	(0, import_react.useEffect)(() => {
		resolvedRef.current = false;
		setRemainingMs(45e3);
		setTriedGuesses([]);
		setClueLevel(0);
		lastSubmittedGuessRef.current = "";
		let lastTick = Date.now();
		const interval = window.setInterval(() => {
			const now = Date.now();
			const dt = now - lastTick;
			lastTick = now;
			if (pausedForFuzzyRef.current) return;
			setRemainingMs((prev) => {
				const next = Math.max(0, prev - dt);
				if (next <= 0 && !resolvedRef.current) {
					resolvedRef.current = true;
					window.clearInterval(interval);
					const fallbackInput = latestInputRef.current.trim() || lastSubmittedGuessRef.current;
					window.setTimeout(() => {
						onResolved({
							playerInput: fallbackInput,
							matchedAnswer: null,
							timedOut: true
						});
					}, 0);
				}
				return next;
			});
		}, 100);
		return () => window.clearInterval(interval);
	}, [prompt.id, onResolved]);
	const triggerRejectionFeedback = (guess) => {
		lastSubmittedGuessRef.current = guess;
		savePendingSuggestion(prompt.id, guess, todayDateKey);
		setTriedGuesses((prev) => prev.includes(guess) ? prev : [...prev, guess]);
		setInputVal("");
		setShakeTrigger(false);
		window.requestAnimationFrame(() => {
			setShakeTrigger(true);
		});
	};
	const handleSubmit = (e) => {
		e.preventDefault();
		if (resolvedRef.current) return;
		const trimmed = inputVal.trim();
		if (!trimmed) return;
		const outcome = matchAnswer(trimmed, prompt.answers);
		if (outcome.status === "exact" || outcome.status === "keywords") {
			resolvedRef.current = true;
			onResolved({
				playerInput: trimmed,
				matchedAnswer: outcome.answer,
				timedOut: false
			});
		} else if (outcome.status === "fuzzy") setFuzzyCandidate(outcome.answer);
		else triggerRejectionFeedback(trimmed);
	};
	const handleFuzzyYes = () => {
		if (resolvedRef.current || !fuzzyCandidate) return;
		resolvedRef.current = true;
		onResolved({
			playerInput: inputVal.trim(),
			matchedAnswer: fuzzyCandidate,
			timedOut: false
		});
	};
	const handleFuzzyNo = () => {
		setFuzzyCandidate(null);
	};
	const handleSkip = () => {
		if (resolvedRef.current) return;
		resolvedRef.current = true;
		onResolved({
			playerInput: inputVal.trim() || lastSubmittedGuessRef.current || "",
			matchedAnswer: null,
			timedOut: false
		});
	};
	const handleRevealClue = () => {
		setClueLevel((prev) => prev < 2 ? prev + 1 : 2);
		inputRef.current?.focus();
	};
	const progressPct = Math.max(0, Math.min(100, remainingMs / 45e3 * 100));
	const secondsLeft = Math.ceil(remainingMs / 1e3);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "w-full border-2 border-[#1A1612] bg-[#F4EBD9] p-4 text-[#1A1612] shadow-[4px_4px_0px_#1A1612]",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center justify-between text-xs text-[#5C3D24] mb-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "font-pixel text-[10px] text-[#1A1612]",
						children: [
							"PROMPT ",
							promptIndex + 1,
							"/",
							8
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "mx-1.5",
						"aria-hidden": "true",
						children: "·"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "font-semibold",
						children: prompt.category
					})
				] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "font-pixel text-[10px] tabular-nums text-[#96281B]",
					children: fuzzyCandidate ? `${secondsLeft}s (PAUSED)` : `${secondsLeft}s`
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "w-full h-2.5 bg-[#D4C5A9] border border-[#1A1612] mb-3 overflow-hidden",
				role: "progressbar",
				"aria-label": "Time remaining",
				"aria-valuenow": secondsLeft,
				"aria-valuemin": 0,
				"aria-valuemax": 45,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "h-full bg-[#C0392B] transition-transform duration-100 origin-left",
					style: { transform: `scaleX(${progressPct / 100})` }
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "text-xl font-bold leading-snug text-[#1A1612] mb-2",
				children: prompt.prompt
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "text-xs text-[#5C3D24] mb-3 flex flex-wrap items-center gap-x-2 gap-y-1",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "font-semibold text-[#1A1612]",
						children: "In this file:"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [tierCounts.common, " Common (+10)"] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						"aria-hidden": "true",
						children: "·"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [tierCounts.uncommon, " Uncommon (+25)"] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						"aria-hidden": "true",
						children: "·"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [tierCounts.rare, " Rare (+50)"] }),
					tierCounts.deep > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						"aria-hidden": "true",
						children: "·"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "font-bold text-[#96281B]",
						children: [tierCounts.deep, " Deep (+100)"]
					})] })
				]
			}),
			clueLevel > 0 && clues.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mb-3 border-2 border-[#1A1612] bg-[#E8DCC4] p-2.5 text-xs space-y-2",
				role: "region",
				"aria-label": "Declassified Clues",
				children: clues.slice(0, clueLevel).map((clue, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: idx > 0 ? "border-t border-[#D4C5A9] pt-2" : void 0,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between font-bold text-[#5C3D24] mb-0.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
							"Lead #",
							idx + 1,
							" (",
							clue.tierLabel,
							" · +",
							clue.feet,
							" ft)"
						] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "font-mono tracking-wider text-[#1A1612]",
							children: clue.maskedName
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-[#1A1612] leading-snug",
						children: clue.factHint
					})]
				}, idx))
			}),
			fuzzyCandidate ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "border-2 border-[#1A1612] bg-[#E8DCC4] p-3 mb-2",
				role: "region",
				"aria-label": "Fuzzy match confirmation",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "text-sm font-medium text-[#1A1612] mb-3",
					children: [
						"Did you mean ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("em", {
							className: "font-bold",
							children: fuzzyCandidate.text
						}),
						"?"
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: handleFuzzyYes,
						className: "min-h-[44px] flex-1 border-2 border-[#1A1612] bg-[#3B5E2B] px-4 py-2 font-pixel text-xs text-[#F4EBD9] shadow-[2px_2px_0px_#1A1612] hover:bg-[#2F4B22] active:translate-y-0.5 cursor-pointer whitespace-nowrap",
						children: "Yes"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: handleFuzzyNo,
						className: "min-h-[44px] flex-1 border-2 border-[#1A1612] bg-[#D4C5A9] px-4 py-2 font-pixel text-xs text-[#1A1612] shadow-[2px_2px_0px_#1A1612] hover:bg-[#C5B393] active:translate-y-0.5 cursor-pointer whitespace-nowrap",
						children: "No"
					})]
				})]
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				onSubmit: handleSubmit,
				className: "space-y-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: shakeTrigger ? "animate-input-shake" : "",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
							htmlFor: "dig-answer-input",
							className: "sr-only",
							children: "Your answer"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							id: "dig-answer-input",
							ref: inputRef,
							type: "text",
							value: inputVal,
							onChange: (e) => setInputVal(e.target.value),
							placeholder: "Type an answer...",
							autoComplete: "off",
							autoCorrect: "off",
							spellCheck: false,
							className: "w-full min-h-[48px] border-2 border-[#1A1612] bg-[#FFFDF9] px-3 py-2.5 text-base text-[#1A1612] placeholder-[#7A6B58] focus:outline-none focus:ring-2 focus:ring-[#C0392B]"
						})]
					}),
					triedGuesses.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						role: "status",
						"aria-live": "polite",
						className: "border border-[#C0392B] bg-[#F9E4E1] px-2.5 py-1.5 text-xs text-[#96281B]",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "font-bold",
							children: [
								"“",
								triedGuesses[triedGuesses.length - 1],
								"” isn't in this file—keep digging while time remains!"
							]
						}), triedGuesses.length > 1 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "text-[11px] text-[#5C3D24] mt-0.5",
							children: ["Tried: ", triedGuesses.join(", ")]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: handleSkip,
								className: "min-h-[44px] px-2 text-xs font-semibold text-[#5C3D24] underline hover:text-[#1A1612] cursor-pointer whitespace-nowrap",
								children: "Skip"
							}), clueLevel < clues.length && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: handleRevealClue,
								className: "min-h-[44px] border-2 border-[#1A1612] bg-[#E8DCC4] px-3 py-1.5 text-xs font-bold text-[#1A1612] shadow-[2px_2px_0px_#1A1612] hover:bg-[#D4C5A9] cursor-pointer whitespace-nowrap",
								children: clueLevel === 0 ? "Clue" : "Deep Clue"
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "submit",
							disabled: inputVal.trim().length === 0,
							className: "min-h-[48px] border-2 border-[#1A1612] bg-[#C0392B] px-6 py-2.5 font-pixel text-xs text-[#F4EBD9] shadow-[3px_3px_0px_#1A1612] hover:bg-[#A52F23] disabled:opacity-50 disabled:cursor-not-allowed active:translate-y-0.5 cursor-pointer whitespace-nowrap",
							children: "Dig"
						})]
					})
				]
			})
		]
	});
};
// src/components/ReceiptCard.tsx
/**
* Styled as an index card (#F4EBD9 cream paper, ink black text)
* with a small red "VERIFIED RECEIPT" stamp (#C0392B) in the corner.
*/
var ReceiptCard = ({ answer, headingPrefix, animateStamp = true }) => {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "relative w-full border-2 border-[#1A1612] bg-[#F4EBD9] p-4 text-[#1A1612] shadow-[4px_4px_0px_#1A1612]",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "border-b-2 border-[#C0392B]/40 pb-2 mb-3 flex items-start justify-between gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
					headingPrefix && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "text-xs font-semibold text-[#5C3D24] mb-0.5",
						children: headingPrefix
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						className: "text-lg font-bold leading-snug text-[#1A1612]",
						children: answer.text
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "text-xs text-[#5C3D24] mt-0.5",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [TIER_LABELS[answer.tier], " tier"] })
					})
				] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: `shrink-0 border-2 border-[#C0392B] px-2 py-1 text-[9px] font-pixel tracking-wider text-[#C0392B] uppercase select-none ${animateStamp ? "animate-stamp-slam" : "-rotate-6"}`,
					children: "VERIFIED RECEIPT"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm leading-relaxed text-[#1A1612] mb-3",
				children: answer.fact
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex items-center justify-end border-t border-[#D4C5A9] pt-2",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
					href: answer.source,
					target: "_blank",
					rel: "noopener noreferrer",
					className: "inline-flex items-center gap-1 text-xs font-bold text-[#96281B] underline hover:text-[#1A1612] min-h-[32px] px-1",
					children: "Source ↗"
				})
			})
		]
	});
};
// src/components/Reveal.tsx
var TIER_ORDER = [
	"common",
	"uncommon",
	"rare",
	"deep"
];
var TIER_DESCRIPTIONS = {
	common: "Basic / surface level",
	uncommon: "Medium / solid recall",
	rare: "Rare / niche history",
	deep: "Deep cut / down the rabbit hole"
};
var TIER_BADGE_COLORS = {
	common: "bg-[#6E492D] text-[#F4EBD9]",
	uncommon: "bg-[#B8860B] text-[#1A1612]",
	rare: "bg-[#C0392B] text-[#F4EBD9]",
	deep: "bg-[#1A1612] text-[#F4EBD9]",
	miss: "bg-[#7A6B58] text-[#F4EBD9]"
};
var Reveal = ({ prompt, promptIndex, result, onNext }) => {
	const [inspectedAnswer, setInspectedAnswer] = (0, import_react.useState)(null);
	const hintAnswer = result.matchedAnswer === null ? getCommonHintAnswer(prompt.answers) : null;
	const answersByTier = (0, import_react.useMemo)(() => {
		const grouped = {
			common: [],
			uncommon: [],
			rare: [],
			deep: []
		};
		for (const ans of prompt.answers) grouped[ans.tier].push(ans);
		return grouped;
	}, [prompt.answers]);
	const isLastPrompt = promptIndex + 1 >= 8;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "w-full space-y-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center justify-between border-2 border-[#1A1612] bg-[#362213] px-4 py-3 shadow-[4px_4px_0px_#1A1612]",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex items-center gap-2.5",
					children: result.matchedAnswer ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: `border-2 border-[#1A1612] px-2.5 py-1 font-pixel text-[11px] uppercase ${TIER_BADGE_COLORS[result.tier]}`,
						children: TIER_LABELS[result.tier]
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "font-bold text-sm text-[#F4EBD9]",
						children: result.timedOut ? "Time's up" : "Not in the files yet"
					})
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "font-pixel text-sm text-[#E6B85C] tabular-nums",
					children: [
						"+",
						result.feet,
						" ft"
					]
				})]
			}),
			result.matchedAnswer ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ReceiptCard, {
				answer: result.matchedAnswer,
				animateStamp: true
			}) : hintAnswer && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ReceiptCard, {
				answer: hintAnswer,
				headingPrefix: "Hint — a common answer in the files:",
				animateStamp: true
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "border-2 border-[#1A1612] bg-[#F4EBD9] p-3.5 text-[#1A1612] shadow-[4px_4px_0px_#1A1612]",
				"aria-label": "4-Tier Dossier Breakdown",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-baseline justify-between gap-2 mb-2.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "font-pixel text-[10px] text-[#5C3D24] uppercase",
							children: "4-Tier Dossier Breakdown"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-[11px] text-[#5C3D24]",
							children: "Tap any answer for receipt"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "space-y-2",
						children: TIER_ORDER.map((t) => {
							const isPlayerTier = result.tier === t;
							const list = answersByTier[t];
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: `border-2 p-2.5 transition-colors ${isPlayerTier ? "border-[#C0392B] bg-[#F9E4E1]" : "border-[#1A1612] bg-[#E8DCC4]"}`,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between gap-2 mb-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: `border border-[#1A1612] px-1.5 py-0.5 font-pixel text-[9px] uppercase ${TIER_BADGE_COLORS[t]}`,
											children: TIER_LABELS[t]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-[11px] font-semibold text-[#5C3D24]",
											children: TIER_DESCRIPTIONS[t]
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-1.5 shrink-0",
										children: [isPlayerTier && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "font-pixel text-[8px] text-[#C0392B] uppercase",
											children: "YOUR PICK"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "font-pixel text-[10px] text-[#1A1612] tabular-nums",
											children: [
												"+",
												TIER_FEET[t],
												" ft"
											]
										})]
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "flex flex-wrap gap-1.5 mt-1.5",
									children: list.map((a) => {
										const isPicked = result.matchedAnswer?.text.toLowerCase() === a.text.toLowerCase();
										const isInspected = inspectedAnswer?.text.toLowerCase() === a.text.toLowerCase();
										return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											"aria-expanded": isInspected,
											onClick: () => setInspectedAnswer(isInspected ? null : a),
											className: `border border-[#1A1612] px-2 py-1 text-xs font-bold transition-colors cursor-pointer ${isPicked ? "bg-[#C0392B] text-[#F4EBD9]" : isInspected ? "bg-[#362213] text-[#E6B85C]" : "bg-[#FFFDF9] text-[#1A1612] hover:bg-[#D4C5A9]"}`,
											children: [a.text, isPicked ? " ★" : ""]
										}, a.text);
									})
								})]
							}, t);
						})
					}),
					inspectedAnswer && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mt-3",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ReceiptCard, {
							answer: inspectedAnswer,
							headingPrefix: "From the files:",
							animateStamp: false
						})
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				onClick: onNext,
				className: "w-full min-h-[48px] border-2 border-[#1A1612] bg-[#C0392B] px-6 py-3 font-pixel text-xs text-[#F4EBD9] shadow-[4px_4px_0px_#1A1612] hover:bg-[#A52F23] active:translate-y-0.5 cursor-pointer whitespace-nowrap",
				children: isLastPrompt ? "See Final Depth" : "Next"
			})
		]
	});
};
var prompts_default = {
	version: 1,
	status: "draft",
	prompts: [
		{
			"id": "tech-killed-off",
			"prompt": "Name a popular app, website, or tech product that got shut down",
			"category": "Digital Graveyard",
			"answers": [
				{
					"text": "Vine",
					"aliases": ["vine app", "twitter vine"],
					"tier": "common",
					"fact": "Twitter bought the 6-second looping video app before it even launched in 2012, then shut down uploads in 2016.",
					"source": "https://en.wikipedia.org/wiki/Vine_(service)"
				},
				{
					"text": "Club Penguin",
					"aliases": ["disney club penguin"],
					"tier": "common",
					"fact": "Disney bought the snow-covered multiplayer world in 2007 for $350 million and shut the original game down in 2017.",
					"source": "https://en.wikipedia.org/wiki/Club_Penguin"
				},
				{
					"text": "Blockbuster",
					"aliases": ["blockbuster video"],
					"tier": "common",
					"fact": "At its 2004 peak it had over 9,000 stores worldwide. Today only one franchised store remains open, in Bend, Oregon.",
					"source": "https://en.wikipedia.org/wiki/Blockbuster_(retailer)"
				},
				{
					"text": "AOL Instant Messenger",
					"aliases": ["aim", "aol messenger"],
					"tier": "common",
					"fact": "AIM dominated 1990s and 2000s online chat with iconic away messages before Verizon shut it down in December 2017.",
					"source": "https://en.wikipedia.org/wiki/AIM_(software)"
				},
				{
					"text": "Google+",
					"aliases": ["google plus", "gplus"],
					"tier": "common",
					"fact": "Google's social network tried to rival Facebook before being retired for consumers in April 2019 after low engagement.",
					"source": "https://en.wikipedia.org/wiki/Google%2B"
				},
				{
					"text": "Internet Explorer",
					"aliases": ["ie", "msie"],
					"tier": "common",
					"fact": "Microsoft's default browser once held over 95 percent market share before being retired for consumers in June 2022.",
					"source": "https://en.wikipedia.org/wiki/Internet_Explorer"
				},
				{
					"text": "iPod",
					"aliases": [
						"apple ipod",
						"ipod touch",
						"ipod classic"
					],
					"tier": "common",
					"fact": "Apple sold roughly 450 million iPods after 2001 before discontinuing the final model, the iPod Touch, in May 2022.",
					"source": "https://en.wikipedia.org/wiki/IPod"
				},
				{
					"text": "Google Glass",
					"aliases": ["project glass"],
					"tier": "uncommon",
					"fact": "Sold to Glass Explorers for $1,500 in 2013, the smart glasses sparked privacy backlash before the consumer edition was pulled in 2015.",
					"source": "https://en.wikipedia.org/wiki/Google_Glass"
				},
				{
					"text": "Google Stadia",
					"aliases": ["stadia"],
					"tier": "uncommon",
					"fact": "Google's cloud gaming service launched in 2019 and shut down in January 2023, with Google refunding all hardware and game purchases.",
					"source": "https://en.wikipedia.org/wiki/Google_Stadia"
				},
				{
					"text": "LimeWire",
					"aliases": ["lime wire"],
					"tier": "uncommon",
					"fact": "A federal court injunction forced the peer-to-peer file-sharing program offline in October 2010 after a lawsuit by the RIAA.",
					"source": "https://en.wikipedia.org/wiki/LimeWire"
				},
				{
					"text": "Yahoo Answers",
					"aliases": ["yahoo! answers"],
					"tier": "uncommon",
					"fact": "Launched in 2005, the chaotic Q&A website hosted millions of internet-famous questions before shutting down permanently in May 2021.",
					"source": "https://en.wikipedia.org/wiki/Yahoo!_Answers"
				},
				{
					"text": "BlackBerry",
					"aliases": [
						"blackberry phone",
						"bbm",
						"rim"
					],
					"tier": "uncommon",
					"fact": "Once the status symbol of executives and presidents, BlackBerry ended support for its classic operating system devices in January 2022.",
					"source": "https://en.wikipedia.org/wiki/BlackBerry"
				},
				{
					"text": "Adobe Flash",
					"aliases": [
						"flash",
						"flash player",
						"macromedia flash"
					],
					"tier": "uncommon",
					"fact": "Flash powered a generation of browser games and cartoons before Adobe ended support and blocked content at the end of 2020.",
					"source": "https://en.wikipedia.org/wiki/Adobe_Flash"
				},
				{
					"text": "Napster",
					"aliases": ["napster peer to peer"],
					"tier": "uncommon",
					"fact": "Shawn Fanning's pioneering MP3-sharing network peaked at 80 million users before court injunctions shut down the original service in 2001.",
					"source": "https://en.wikipedia.org/wiki/Napster"
				},
				{
					"text": "Omegle",
					"aliases": ["omegle chat"],
					"tier": "uncommon",
					"fact": "The anonymous stranger-chat website ran for 14 years before founder Leif K-Brooks shut it down abruptly in November 2023.",
					"source": "https://en.wikipedia.org/wiki/Omegle"
				},
				{
					"text": "MSN Messenger",
					"aliases": ["windows live messenger", "msn"],
					"tier": "uncommon",
					"fact": "Microsoft's flagship desktop chat app had over 300 million monthly users before being phased out in favor of Skype in 2013.",
					"source": "https://en.wikipedia.org/wiki/Windows_Live_Messenger"
				},
				{
					"text": "Quibi",
					"aliases": ["quick bites"],
					"tier": "rare",
					"fact": "Founded by Jeffrey Katzenberg and Meg Whitman with $1.75 billion in funding, the short-form mobile streaming app lasted just six months in 2020.",
					"source": "https://en.wikipedia.org/wiki/Quibi"
				},
				{
					"text": "Google Reader",
					"aliases": ["greader"],
					"tier": "rare",
					"fact": "Google's beloved RSS feed aggregator was retired in July 2013, prompting the creation of the Killed by Google graveyard list.",
					"source": "https://en.wikipedia.org/wiki/Google_Reader"
				},
				{
					"text": "Windows Phone",
					"aliases": ["windows mobile"],
					"tier": "rare",
					"fact": "Microsoft wrote off $7.6 billion after buying Nokia's phone business and officially ended Windows 10 Mobile support in December 2019.",
					"source": "https://en.wikipedia.org/wiki/Windows_Phone"
				},
				{
					"text": "Yik Yak",
					"aliases": ["yikyak"],
					"tier": "rare",
					"fact": "The anonymous location-based college message board raised over $70 million before shutting down its original service in 2017.",
					"source": "https://en.wikipedia.org/wiki/Yik_Yak"
				},
				{
					"text": "Zune",
					"aliases": ["microsoft zune"],
					"tier": "rare",
					"fact": "Microsoft's brown-cased MP3 player aimed to challenge the iPod in 2006 before hardware production ended in 2011.",
					"source": "https://en.wikipedia.org/wiki/Zune"
				},
				{
					"text": "GeoCities",
					"aliases": ["yahoo geocities"],
					"tier": "rare",
					"fact": "Yahoo paid $3.57 billion for the pioneering DIY web host in 1999 before deleting millions of personal pages in 2009.",
					"source": "https://en.wikipedia.org/wiki/GeoCities"
				},
				{
					"text": "Friendster",
					"aliases": ["friendster social"],
					"tier": "rare",
					"fact": "One of the earliest social networks hit 115 million users before server slowdowns lost its audience to Myspace and Facebook.",
					"source": "https://en.wikipedia.org/wiki/Friendster"
				},
				{
					"text": "Mixer",
					"aliases": ["microsoft mixer", "beam"],
					"tier": "rare",
					"fact": "Microsoft paid tens of millions to sign Ninja and Shroud exclusively, then shut down its Twitch rival less than a year later.",
					"source": "https://en.wikipedia.org/wiki/Mixer_(service)"
				},
				{
					"text": "Periscope",
					"aliases": ["twitter periscope"],
					"tier": "rare",
					"fact": "Twitter bought the live-streaming app in 2015 and shut down the standalone service in March 2021 after shifting broadcasts into Twitter.",
					"source": "https://en.wikipedia.org/wiki/Periscope_(service)"
				},
				{
					"text": "Juicero",
					"aliases": ["juicero press"],
					"tier": "deep",
					"fact": "A Silicon Valley startup raised $120 million for a $699 Wi-Fi-connected juice press until reporters showed you could squeeze its packets by hand.",
					"source": "https://en.wikipedia.org/wiki/Juicero"
				},
				{
					"text": "CNN+",
					"aliases": ["cnn plus"],
					"tier": "deep",
					"fact": "CNN's standalone subscription streaming service launched on March 29, 2022, and was shut down just 32 days later.",
					"source": "https://en.wikipedia.org/wiki/CNN%2B"
				},
				{
					"text": "Beeper Mini",
					"aliases": ["beeper"],
					"tier": "deep",
					"fact": "In December 2023, the app reverse-engineered Apple's iMessage protocol to give Android users blue bubbles; Apple blocked it within days.",
					"source": "https://en.wikipedia.org/wiki/Beeper_(company)"
				},
				{
					"text": "Pebble",
					"aliases": ["pebble watch", "pebble smartwatch"],
					"tier": "deep",
					"fact": "The Kickstarter-funded e-paper smartwatch pioneered wearables before Fitbit bought its software assets and shut down hardware operations in 2016.",
					"source": "https://en.wikipedia.org/wiki/Pebble_(watch)"
				},
				{
					"text": "Google Wave",
					"aliases": ["apache wave"],
					"tier": "deep",
					"fact": "Unveiled in 2009 as a futuristic fusion of email, chat, and real-time docs, Google halted development just one year later.",
					"source": "https://en.wikipedia.org/wiki/Apache_Wave"
				},
				{
					"text": "Orkut",
					"aliases": ["google orkut"],
					"tier": "deep",
					"fact": "Google's first social network became wildly popular in Brazil and India before shutting down in September 2014.",
					"source": "https://en.wikipedia.org/wiki/Orkut"
				},
				{
					"text": "Microsoft Kin",
					"aliases": [
						"kin phone",
						"kin one",
						"kin two"
					],
					"tier": "deep",
					"fact": "Microsoft spent roughly a billion dollars building a teen social phone in 2010 and canceled it after just 48 days on sale.",
					"source": "https://en.wikipedia.org/wiki/Microsoft_Kin"
				}
			]
		},
		{
			"id": "bizarre-modern-news",
			"prompt": "Name a bizarre real-world news event from the 2020s that dominated the internet",
			"category": "Modern Rabbit Holes",
			"answers": [
				{
					"text": "Ever Given blocking the Suez Canal",
					"aliases": [
						"ever given",
						"suez canal ship",
						"evergreen ship",
						"suez canal"
					],
					"keywords": [
						["suez", "ship"],
						["suez", "canal"],
						["ever", "given"]
					],
					"tier": "common",
					"fact": "In March 2021, the 400-meter container ship Ever Given wedged sideways in the Suez Canal for six days, freezing billions in global trade.",
					"source": "https://en.wikipedia.org/wiki/2021_Suez_Canal_obstruction"
				},
				{
					"text": "Chinese spy balloon",
					"aliases": [
						"spy balloon",
						"chinese balloon",
						"weather balloon"
					],
					"keywords": [["balloon"]],
					"tier": "common",
					"fact": "In February 2023, a high-altitude balloon drifted across North America before an F-22 fighter jet shot it down off South Carolina.",
					"source": "https://en.wikipedia.org/wiki/2023_Chinese_balloon_incident"
				},
				{
					"text": "Titan submersible implosion",
					"aliases": [
						"oceangate",
						"titan sub",
						"titanic sub",
						"titan submersible"
					],
					"keywords": [
						["oceangate"],
						["titan", "sub"],
						["titanic", "sub"]
					],
					"tier": "common",
					"fact": "In June 2023, OceanGate's carbon-fiber submersible lost contact diving to the Titanic wreck, triggering a massive multi-day search.",
					"source": "https://en.wikipedia.org/wiki/Titan_submersible_implosion"
				},
				{
					"text": "Will Smith Oscars slap",
					"aliases": [
						"oscars slap",
						"chris rock slap",
						"will smith slap"
					],
					"keywords": [["oscars", "slap"], ["will smith", "slap"]],
					"tier": "common",
					"fact": "During the 2022 Academy Awards broadcast, Will Smith walked onstage and slapped presenter Chris Rock before winning Best Actor minutes later.",
					"source": "https://en.wikipedia.org/wiki/Chris_Rock%E2%80%93Will_Smith_slapping_incident"
				},
				{
					"text": "ChatGPT launch",
					"aliases": ["chatgpt", "openai chatgpt"],
					"keywords": [["chatgpt"]],
					"tier": "common",
					"fact": "Released quietly by OpenAI in November 2022, ChatGPT reached 100 million monthly users in two months, the fastest app growth on record.",
					"source": "https://en.wikipedia.org/wiki/ChatGPT"
				},
				{
					"text": "Twitter rebranding to X",
					"aliases": [
						"twitter to x",
						"x rebrand",
						"elon musk twitter"
					],
					"keywords": [["twitter", "x"], ["rebrand", "x"]],
					"tier": "common",
					"fact": "In July 2023, Elon Musk retired Twitter's iconic blue bird logo and renamed the platform X, even installing a flashing roof sign in San Francisco.",
					"source": "https://en.wikipedia.org/wiki/Twitter"
				},
				{
					"text": "Murder hornets in the US",
					"aliases": [
						"murder hornets",
						"asian giant hornet",
						"giant hornet"
					],
					"keywords": [["murder", "hornet"], ["giant", "hornet"]],
					"tier": "common",
					"fact": "In 2020, entomologists in Washington state tracked down nests of invasive northern giant hornets using tiny radio transmitters tied to captured hornets.",
					"source": "https://en.wikipedia.org/wiki/Northern_giant_hornet"
				},
				{
					"text": "GameStop short squeeze",
					"aliases": [
						"gamestop",
						"wallstreetbets",
						"gme",
						"roaring kitty"
					],
					"keywords": [["gamestop"]],
					"tier": "uncommon",
					"fact": "In January 2021, retail traders on Reddit's r/WallStreetBets drove GameStop's stock up over 1,500 percent, squeezing hedge funds like Melvin Capital.",
					"source": "https://en.wikipedia.org/wiki/GameStop_short_squeeze"
				},
				{
					"text": "CrowdStrike global outage",
					"aliases": [
						"crowdstrike",
						"blue screen outage",
						"crowdstrike update"
					],
					"keywords": [["crowdstrike"]],
					"tier": "uncommon",
					"fact": "In July 2024, a faulty sensor configuration update from cybersecurity firm CrowdStrike crashed 8.5 million Windows machines worldwide.",
					"source": "https://en.wikipedia.org/wiki/2024_CrowdStrike_incident"
				},
				{
					"text": "Utah monolith",
					"aliases": [
						"desert monolith",
						"metal monolith",
						"monolith"
					],
					"keywords": [["monolith"]],
					"tier": "uncommon",
					"fact": "In November 2020, state biologists counting bighorn sheep from a helicopter found a 10-foot stainless-steel pillar hidden in a red-rock canyon.",
					"source": "https://en.wikipedia.org/wiki/Utah_monolith"
				},
				{
					"text": "FTX collapse",
					"aliases": [
						"ftx",
						"sam bankman fried",
						"sbf"
					],
					"keywords": [["ftx"]],
					"tier": "uncommon",
					"fact": "The $32 billion cryptocurrency exchange imploded in days in November 2022 after revelations that customer deposits had been secretly spent.",
					"source": "https://en.wikipedia.org/wiki/Bankruptcy_of_FTX"
				},
				{
					"text": "Barbenheimer",
					"aliases": ["barbie oppenheimer"],
					"keywords": [["barbenheimer"]],
					"tier": "uncommon",
					"fact": "In July 2023, the simultaneous release of Barbie and Oppenheimer sparked a global double-feature meme that pushed both films to massive box office highs.",
					"source": "https://en.wikipedia.org/wiki/Barbenheimer"
				},
				{
					"text": "Boeing door plug blowout",
					"aliases": [
						"alaska airlines door",
						"boeing door",
						"door plug"
					],
					"keywords": [["door", "plug"], ["boeing", "door"]],
					"tier": "uncommon",
					"fact": "In January 2024, a fuselage door plug tore off an Alaska Airlines 737 MAX mid-flight over Oregon, grounding 171 jets across the United States.",
					"source": "https://en.wikipedia.org/wiki/Alaska_Airlines_Flight_1282"
				},
				{
					"text": "Zoom cat lawyer",
					"aliases": [
						"cat lawyer",
						"im not a cat",
						"rod ponton"
					],
					"keywords": [["cat", "lawyer"], ["not", "cat"]],
					"tier": "uncommon",
					"fact": "In February 2021, a Texas attorney accidentally appeared in virtual court stuck behind a kitten filter and solemnly told the judge, I am not a cat.",
					"source": "https://en.wikipedia.org/wiki/Zoom_cat_lawyer"
				},
				{
					"text": "Moo Deng",
					"aliases": ["pygmy hippo", "baby hippo"],
					"keywords": [["moo deng"]],
					"tier": "uncommon",
					"fact": "A bouncy baby pygmy hippo born at a Thai zoo in July 2024 went globally viral, doubling zoo attendance and inspiring memes worldwide.",
					"source": "https://en.wikipedia.org/wiki/Moo_Deng"
				},
				{
					"text": "Willy's Chocolate Experience",
					"aliases": [
						"glasgow willy wonka",
						"willy wonka experience",
						"the unknown"
					],
					"keywords": [["wonka"], ["willy", "chocolate"]],
					"tier": "rare",
					"fact": "In February 2024, an AI-advertised family event in Glasgow turned out to be an almost empty warehouse, prompting parents to call police.",
					"source": "https://en.wikipedia.org/wiki/Willy%27s_Chocolate_Experience"
				},
				{
					"text": "Orcas attacking boats",
					"aliases": [
						"orca boat attacks",
						"white gladis",
						"iberian orcas"
					],
					"keywords": [["orca"]],
					"tier": "rare",
					"fact": "Starting in 2020, a subpopulation of Iberian orcas began ramming and snapping the rudders off sailboats near the Strait of Gibraltar.",
					"source": "https://en.wikipedia.org/wiki/Iberian_orca_attacks"
				},
				{
					"text": "Four Seasons Total Landscaping",
					"aliases": ["four seasons landscaping"],
					"keywords": [["four seasons"]],
					"tier": "rare",
					"fact": "In November 2020, a campaign press conference was held outside a Philadelphia landscaping business beside a crematorium and an industrial strip.",
					"source": "https://en.wikipedia.org/wiki/Four_Seasons_Total_Landscaping_press_conference"
				},
				{
					"text": "Gorilla Glue girl",
					"aliases": ["tessica brown", "gorilla glue hair"],
					"keywords": [["gorilla glue"]],
					"tier": "rare",
					"fact": "In February 2021, a Louisiana woman went viral on TikTok after using spray adhesive on her hair when she ran out of hairspray.",
					"source": "https://en.wikipedia.org/wiki/Tessica_Brown"
				},
				{
					"text": "Raygun Olympic breakdancing",
					"aliases": [
						"raygun",
						"rachael gunn",
						"australian breakdancer"
					],
					"keywords": [["raygun"]],
					"tier": "rare",
					"fact": "Australian breaker Rachael Gunn scored zero points at the 2024 Paris Olympics with her kangaroo hop routine, becoming the Games' biggest meme.",
					"source": "https://en.wikipedia.org/wiki/Rachael_Gunn"
				},
				{
					"text": "New Jersey drone sightings",
					"aliases": [
						"nj drones",
						"new jersey drones",
						"mystery drones"
					],
					"keywords": [["jersey", "drone"]],
					"tier": "rare",
					"fact": "In late 2024, thousands of nighttime sky sightings across New Jersey sparked congressional briefings before federal agencies attributed them to lawful aircraft.",
					"source": "https://en.wikipedia.org/wiki/2024_United_States_drone_sightings"
				},
				{
					"text": "Boeing Starliner stranded astronauts",
					"aliases": [
						"starliner",
						"stranded astronauts",
						"butch and suni"
					],
					"keywords": [["starliner"], ["stranded", "astronaut"]],
					"tier": "rare",
					"fact": "An eight-day test flight to the International Space Station in June 2024 stretched past nine months after thruster problems forced Starliner home empty.",
					"source": "https://en.wikipedia.org/wiki/Boeing_Crew_Flight_Test"
				},
				{
					"text": "Yusuf Dikec Olympic shooter",
					"aliases": [
						"turkish shooter",
						"yusuf dikec",
						"olympic shooter"
					],
					"keywords": [["dikec"], ["turkish", "shooter"]],
					"tier": "rare",
					"fact": "At the 2024 Paris Olympics, Turkish pistol shooter Yusuf Dikec won silver with one hand in his pocket and no specialized optical gear.",
					"source": "https://en.wikipedia.org/wiki/Yusuf_Dike%C3%A7"
				},
				{
					"text": "Bored Ape NFT boom",
					"aliases": [
						"bored ape",
						"bored ape yacht club",
						"bayc",
						"nft boom"
					],
					"keywords": [["bored ape"]],
					"tier": "rare",
					"fact": "In 2021 and 2022, cartoon ape NFTs sold for hundreds of thousands of dollars to celebrities before floor prices plunged over 90 percent.",
					"source": "https://en.wikipedia.org/wiki/Bored_Ape"
				},
				{
					"text": "Carlsen–Niemann chess cheating controversy",
					"aliases": [
						"hans niemann",
						"niemann carlsen",
						"chess cheating scandal",
						"carlsen niemann"
					],
					"keywords": [["niemann"], ["chess", "cheating"]],
					"tier": "deep",
					"fact": "After 19-year-old Hans Niemann beat world champion Magnus Carlsen in September 2022, cheating allegations triggered a $100 million lawsuit and an international probe.",
					"source": "https://en.wikipedia.org/wiki/Carlsen%E2%80%93Niemann_controversy"
				},
				{
					"text": "Lead weights in fishing tournament",
					"aliases": [
						"walleye cheating scandal",
						"lake erie fishing scandal",
						"we got weights in fish"
					],
					"keywords": [["weights", "fish"], ["walleye"]],
					"tier": "deep",
					"fact": "At a 2022 Lake Erie walleye tournament, officials cut open the winning catch on video and found lead sinkers stuffed inside the fish.",
					"source": "https://en.wikipedia.org/wiki/Lake_Erie_Walleye_Trail_cheating_scandal"
				},
				{
					"text": "Flaco the escaped owl",
					"aliases": ["flaco", "central park owl"],
					"keywords": [["flaco"]],
					"tier": "deep",
					"fact": "After vandals cut open his Central Park Zoo cage in 2023, a Eurasian eagle-owl learned to hunt rats and lived free in Manhattan for a year.",
					"source": "https://en.wikipedia.org/wiki/Flaco_(owl)"
				},
				{
					"text": "New York–Dublin Portal",
					"aliases": [
						"dublin portal",
						"nyc portal",
						"the portal"
					],
					"keywords": [["dublin", "portal"], ["york", "portal"]],
					"tier": "deep",
					"fact": "A live 24/7 video sculpture linking Manhattan and Dublin in May 2024 was temporarily shut down days after opening due to unruly spectator antics.",
					"source": "https://en.wikipedia.org/wiki/New_York%E2%80%93Dublin_Portal"
				},
				{
					"text": "LK-99 superconductor hype",
					"aliases": [
						"lk-99",
						"lk99",
						"room temperature superconductor"
					],
					"keywords": [["lk99"], ["lk 99"]],
					"tier": "deep",
					"fact": "In July 2023, a Korean preprint claiming a room-temperature superconductor sparked livestreamed DIY lab replications before physicists confirmed it was not superconducting.",
					"source": "https://en.wikipedia.org/wiki/LK-99"
				},
				{
					"text": "Chicago Rat Hole",
					"aliases": ["rat hole", "roscoe village rat hole"],
					"keywords": [["rat", "hole"]],
					"tier": "deep",
					"fact": "In January 2024, a rat-shaped imprint in a Chicago sidewalk became a tourist shrine where visitors left coins and even held a wedding before the city removed it.",
					"source": "https://en.wikipedia.org/wiki/Chicago_rat_hole"
				},
				{
					"text": "Cinnamon Toast Crunch shrimp tails",
					"aliases": ["shrimp tails", "jensen karp"],
					"keywords": [["shrimp", "tail"]],
					"tier": "deep",
					"fact": "In March 2021, a viral thread claiming shrimp tails were found inside a cereal box consumed social media for days before General Mills blamed sugar clumps.",
					"source": "https://en.wikipedia.org/wiki/Cinnamon_Toast_Crunch"
				}
			]
		},
		{
			"id": "hidden-everyday-things",
			"prompt": "Name something hidden in everyday life that most people walk right past",
			"category": "Hidden in Plain Sight",
			"answers": [
				{
					"text": "FedEx arrow",
					"aliases": ["fedex logo arrow", "fedex"],
					"keywords": [["fedex"]],
					"tier": "common",
					"fact": "Designed by Lindon Leader in 1994, the negative space between the E and x in the FedEx wordmark forms a right-pointing arrow.",
					"source": "https://en.wikipedia.org/wiki/FedEx"
				},
				{
					"text": "Fuel gauge arrow",
					"aliases": [
						"gas gauge arrow",
						"car fuel arrow",
						"moylan arrow"
					],
					"keywords": [["fuel", "arrow"], ["gas", "arrow"]],
					"tier": "common",
					"fact": "The tiny triangle beside the gas pump icon on nearly every modern dashboard points to the side of the car where the fuel cap sits.",
					"source": "https://en.wikipedia.org/wiki/Fuel_gauge"
				},
				{
					"text": "Amazon smile arrow",
					"aliases": ["amazon logo arrow", "amazon arrow"],
					"keywords": [["amazon", "arrow"], ["amazon", "smile"]],
					"tier": "common",
					"fact": "The curved orange arrow in Amazon's logo points from A to Z to signal they sell everything, while doubling as a smile.",
					"source": "https://en.wikipedia.org/wiki/Amazon_(company)"
				},
				{
					"text": "Toblerone bear",
					"aliases": ["toblerone logo", "bear in toblerone"],
					"keywords": [["toblerone"]],
					"tier": "common",
					"fact": "Hidden inside the Matterhorn mountain illustration on classic Toblerone bars is a white silhouette of a bear, the symbol of Bern, Switzerland.",
					"source": "https://en.wikipedia.org/wiki/Toblerone"
				},
				{
					"text": "Baskin-Robbins 31",
					"aliases": ["baskin robbins logo", "31 flavors logo"],
					"keywords": [["baskin", "31"], ["baskin robbins"]],
					"tier": "common",
					"fact": "The pink portions of the B and R in the Baskin-Robbins logo form the number 31, representing its original 31 ice cream flavors.",
					"source": "https://en.wikipedia.org/wiki/Baskin-Robbins"
				},
				{
					"text": "Keyboard bumps on F and J",
					"aliases": [
						"f and j bumps",
						"homing bars",
						"keyboard ridges"
					],
					"keywords": [["f", "j"], ["homing", "bar"]],
					"tier": "common",
					"fact": "The tiny raised ridges on the F and J keys were patented by June Botich in 2002 so touch typists can find home row without looking.",
					"source": "https://en.wikipedia.org/wiki/Touch_typing"
				},
				{
					"text": "Tactile paving bumps",
					"aliases": [
						"bumpy sidewalk tiles",
						"truncated domes",
						"tenji blocks"
					],
					"keywords": [["tactile", "paving"], ["sidewalk", "bump"]],
					"tier": "common",
					"fact": "Invented in Japan by Seiichi Miyake in 1965, raised sidewalk blocks use dots to warn of hazards and bars to guide blind pedestrians forward.",
					"source": "https://en.wikipedia.org/wiki/Tactile_paving"
				},
				{
					"text": "Fake building facades hiding subways or vents",
					"aliases": [
						"58 joralemon street",
						"23 leinster gardens",
						"fake houses",
						"transformer buildings"
					],
					"keywords": [["fake", "building"], ["joralemon"]],
					"tier": "uncommon",
					"fact": "58 Joralemon Street in Brooklyn looks like an 1847 brick townhouse, but inside it is actually a subway ventilation shaft and emergency exit.",
					"source": "https://en.wikipedia.org/wiki/58_Joralemon_Street"
				},
				{
					"text": "Cell tower disguised as a tree",
					"aliases": [
						"fake tree cell tower",
						"stealth cell tower",
						"pine tree tower",
						"monopalm"
					],
					"keywords": [["cell", "tree"], ["tower", "tree"]],
					"tier": "uncommon",
					"fact": "Known in telecom as concealment sites or monopalms, thousands of cell antennas are disguised as oversized plastic pine trees, cacti, or church steeples.",
					"source": "https://en.wikipedia.org/wiki/Cell_site"
				},
				{
					"text": "Hostile architecture",
					"aliases": [
						"anti homeless benches",
						"skate stoppers",
						"defensive architecture"
					],
					"keywords": [["hostile", "architecture"]],
					"tier": "uncommon",
					"fact": "Sloped bus-stop seats, center armrests on park benches, and metal ledge bolts are deliberately engineered to stop sleeping or skateboarding.",
					"source": "https://en.wikipedia.org/wiki/Hostile_architecture"
				},
				{
					"text": "Hole in a pen cap",
					"aliases": ["bic pen cap hole", "pen cap hole"],
					"keywords": [["pen", "hole"]],
					"tier": "uncommon",
					"fact": "Bic redesigned its Cristal pen cap in 1991 with a top vent hole to reduce choking risk if someone accidentally swallows the cap.",
					"source": "https://en.wikipedia.org/wiki/Bic_Cristal"
				},
				{
					"text": "Jeans coin pocket",
					"aliases": ["watch pocket", "tiny jeans pocket"],
					"keywords": [["watch", "pocket"], ["coin", "pocket"]],
					"tier": "uncommon",
					"fact": "The small pocket sewn inside the right front pocket of Levi's jeans was originally designed in 1873 to hold a cowboy's pocket watch.",
					"source": "https://en.wikipedia.org/wiki/Jeans"
				},
				{
					"text": "Airplane window pinhole",
					"aliases": ["bleed hole", "plane window hole"],
					"keywords": [["window", "hole"], ["bleed", "hole"]],
					"tier": "uncommon",
					"fact": "The tiny pinhole at the bottom of commercial airplane windows regulates cabin air pressure between the panes and prevents fogging.",
					"source": "https://en.wikipedia.org/wiki/Aircraft_cabin"
				},
				{
					"text": "Car windshield black dots",
					"aliases": [
						"frits",
						"frit band",
						"windshield dots"
					],
					"keywords": [["frit"], ["windshield", "dot"]],
					"tier": "uncommon",
					"fact": "The baked-on black ceramic band and dot matrix around car windshields protect the urethane glue from UV rays and ease thermal stress.",
					"source": "https://en.wikipedia.org/wiki/Frit"
				},
				{
					"text": "Hidden Mickeys at Disney",
					"aliases": ["hidden mickey", "hidden mickeys"],
					"keywords": [["hidden", "mickey"]],
					"tier": "uncommon",
					"fact": "Disney Imagineers have secretly tucked hundreds of three-circle Mickey Mouse silhouettes into rides, carpets, and stonework across Disney parks.",
					"source": "https://en.wikipedia.org/wiki/Hidden_Mickey"
				},
				{
					"text": "Utility paint markings on streets",
					"aliases": [
						"spray paint street markings",
						"apwa color code",
						"utility markings"
					],
					"keywords": [["utility", "marking"], ["street", "paint"]],
					"tier": "uncommon",
					"fact": "Colored spray-paint lines on sidewalks follow a national code: red for electric, yellow for gas, blue for water, and orange for fiber optics.",
					"source": "https://en.wikipedia.org/wiki/Utility_location"
				},
				{
					"text": "33 Thomas Street",
					"aliases": [
						"att long lines building",
						"titanpointe",
						"windowless skyscraper"
					],
					"keywords": [
						["33 thomas"],
						["long lines"],
						["titanpointe"]
					],
					"tier": "rare",
					"fact": "A 550-foot windowless brutalist skyscraper in Lower Manhattan built to withstand nuclear fallout and house AT&T telecom switches.",
					"source": "https://en.wikipedia.org/wiki/33_Thomas_Street"
				},
				{
					"text": "Yellow tracking dots from color printers",
					"aliases": [
						"machine identification codes",
						"printer tracking dots",
						"yellow printer dots"
					],
					"keywords": [["printer", "dots"], ["yellow", "dots"]],
					"tier": "rare",
					"fact": "Many color laser printers print a nearly invisible grid of tiny yellow dots on every page encoding the printer's serial number and timestamp.",
					"source": "https://en.wikipedia.org/wiki/Machine_Identification_Code"
				},
				{
					"text": "Goodwill or thrift store tag colors",
					"aliases": ["bread tag colors", "bread clip colors"],
					"keywords": [["bread", "tag"], ["bread", "clip"]],
					"tier": "rare",
					"fact": "Many commercial bakeries color-code plastic bread clips by the day of the week the loaf was baked so stockers can rotate shelves fast.",
					"source": "https://en.wikipedia.org/wiki/Bread_clip"
				},
				{
					"text": "Manhole cover markings",
					"aliases": ["coal chute covers", "manhole covers"],
					"keywords": [["manhole"]],
					"tier": "rare",
					"fact": "Round manhole covers cannot fall into their own openings at any angle, and their raised patterns identify the exact utility buried underneath.",
					"source": "https://en.wikipedia.org/wiki/Manhole_cover"
				},
				{
					"text": "Whispering gallery in Grand Central",
					"aliases": ["grand central whispering gallery", "whispering arch"],
					"keywords": [["whispering", "gallery"]],
					"tier": "rare",
					"fact": "Outside Grand Central Terminal's Oyster Bar, ceramic tile arches carry a quiet whisper diagonally across the crowded hall to the opposite corner.",
					"source": "https://en.wikipedia.org/wiki/Grand_Central_Terminal"
				},
				{
					"text": "57 on Heinz ketchup bottles",
					"aliases": ["heinz 57", "ketchup bottle 57"],
					"keywords": [["heinz", "57"]],
					"tier": "rare",
					"fact": "The embossed 57 on the neck of glass Heinz ketchup bottles marks the exact sweet spot to tap so ketchup flows smoothly.",
					"source": "https://en.wikipedia.org/wiki/Heinz_57"
				},
				{
					"text": "Number stations on shortwave radio",
					"aliases": ["numbers stations", "number station"],
					"keywords": [["number", "station"], ["numbers", "station"]],
					"tier": "rare",
					"fact": "For decades, mysterious shortwave radio stations have broadcast synthesized voices reading groups of numbers, widely believed to send coded spy messages.",
					"source": "https://en.wikipedia.org/wiki/Numbers_station"
				},
				{
					"text": "Trap streets on maps",
					"aliases": [
						"paper towns",
						"fake streets on maps",
						"agloe"
					],
					"keywords": [["trap", "street"], ["paper", "town"]],
					"tier": "rare",
					"fact": "Mapmakers deliberately invented fake towns and non-existent streets like Agloe, New York, to catch competitors copying their maps.",
					"source": "https://en.wikipedia.org/wiki/Trap_street"
				},
				{
					"text": "Shoe-size Brannock Device marks",
					"aliases": ["brannock device"],
					"keywords": [["brannock"]],
					"tier": "rare",
					"fact": "The metal foot-measuring tool in shoe stores measures both total foot length and heel-to-ball arch length, though most people ignore the arch slider.",
					"source": "https://en.wikipedia.org/wiki/Brannock_Device"
				},
				{
					"text": "EURion constellation on banknotes",
					"aliases": [
						"eurion",
						"omron rings",
						"banknote rings"
					],
					"keywords": [["eurion"]],
					"tier": "deep",
					"fact": "A pattern of five small rings hidden in the artwork of US dollars, euros, and other bills that causes color photocopiers to refuse to print.",
					"source": "https://en.wikipedia.org/wiki/EURion_constellation"
				},
				{
					"text": "Dazzle camouflage",
					"aliases": ["razzle dazzle", "test car wrap"],
					"keywords": [["dazzle"]],
					"tier": "deep",
					"fact": "Originally painted on WWI warships to confuse enemy rangefinders, swirling geometric patterns are used today by automakers on prototype cars on public roads.",
					"source": "https://en.wikipedia.org/wiki/Dazzle_camouflage"
				},
				{
					"text": "Survey benchmarks",
					"aliases": [
						"usgs benchmark",
						"geodetic marker",
						"brass survey marker"
					],
					"keywords": [["benchmark"], ["survey", "marker"]],
					"tier": "deep",
					"fact": "Bronze disks embedded into sidewalks, bridges, and mountain peaks mark exact latitude, longitude, and elevation for national mapping grids.",
					"source": "https://en.wikipedia.org/wiki/Benchmark_(surveying)"
				},
				{
					"text": "Desire paths",
					"aliases": [
						"desire lines",
						"cow paths",
						"goat tracks"
					],
					"keywords": [["desire", "path"], ["desire", "line"]],
					"tier": "deep",
					"fact": "Dirt trails worn into grass by pedestrians taking shortcuts are called desire paths, and some universities pave them after watching where students walk.",
					"source": "https://en.wikipedia.org/wiki/Desire_path"
				},
				{
					"text": "Microprinting on checks and currency",
					"aliases": ["microprinting", "check signature line"],
					"keywords": [["microprint"]],
					"tier": "deep",
					"fact": "Under a magnifying glass, the signature line on a personal bank check is not a solid line at all—it is the words AUTHORIZED SIGNATURE repeated.",
					"source": "https://en.wikipedia.org/wiki/Microprinting"
				},
				{
					"text": "Plimsoll line on ships",
					"aliases": ["plimsoll mark", "load line"],
					"keywords": [["plimsoll"]],
					"tier": "deep",
					"fact": "Painted on every cargo vessel's hull since the 1870s, the ringed Plimsoll line indicates the maximum safe loading depth in different ocean waters.",
					"source": "https://en.wikipedia.org/wiki/Waterline"
				},
				{
					"text": "Wilhelm scream in movies",
					"aliases": ["wilhelm scream"],
					"keywords": [["wilhelm", "scream"]],
					"tier": "deep",
					"fact": "Recorded in 1951 for Distant Drums, the same stock sound effect of a man screaming has been tucked by sound editors into over 400 films.",
					"source": "https://en.wikipedia.org/wiki/Wilhelm_scream"
				}
			]
		},
		{
			"id": "secret-programs",
			"prompt": "Name a secret government program that's been declassified",
			"category": "Spycraft",
			"answers": [
				{
					"text": "MKUltra",
					"aliases": [
						"mk ultra",
						"mk-ultra",
						"project mkultra",
						"mkultra program"
					],
					"tier": "common",
					"fact": "A CIA mind-control research program (1953–1973) that dosed people with LSD, often without their knowledge.",
					"source": "https://en.wikipedia.org/wiki/MKUltra"
				},
				{
					"text": "Manhattan Project",
					"aliases": ["the manhattan project"],
					"tier": "common",
					"fact": "The secret WWII program that built the first atomic bombs.",
					"source": "https://en.wikipedia.org/wiki/Manhattan_Project"
				},
				{
					"text": "Area 51",
					"aliases": ["groom lake", "dreamland"],
					"tier": "common",
					"fact": "The CIA only officially acknowledged the secret Nevada test base in 2013, declassifying documents about U-2 and OXCART spy plane tests.",
					"source": "https://en.wikipedia.org/wiki/Area_51"
				},
				{
					"text": "PRISM",
					"aliases": ["nsa prism", "prism program"],
					"tier": "common",
					"fact": "An NSA internet surveillance program started in 2007 and publicly exposed by Edward Snowden's leaked slides in 2013.",
					"source": "https://en.wikipedia.org/wiki/PRISM"
				},
				{
					"text": "Tuskegee Syphilis Study",
					"aliases": ["tuskegee study", "tuskegee experiment"],
					"tier": "common",
					"fact": "From 1932 to 1972, the US Public Health Service withheld penicillin from Black men in Alabama to observe untreated syphilis.",
					"source": "https://en.wikipedia.org/wiki/Tuskegee_Syphilis_Study"
				},
				{
					"text": "Ultra",
					"aliases": [
						"ultra",
						"bletchley park",
						"enigma",
						"project ultra"
					],
					"tier": "common",
					"fact": "Britain kept its WWII codebreaking triumph at Bletchley Park secret for nearly 30 years before declassifying Ultra in 1974.",
					"source": "https://en.wikipedia.org/wiki/Ultra_(cryptography)"
				},
				{
					"text": "Bay of Pigs",
					"aliases": ["operation zapata", "bay of pigs invasion"],
					"tier": "common",
					"fact": "A CIA-backed 1961 invasion of Cuba by exiles collapsed in three days, with internal postmortems declassified decades later.",
					"source": "https://en.wikipedia.org/wiki/Bay_of_Pigs_Invasion"
				},
				{
					"text": "COINTELPRO",
					"aliases": ["cointel pro", "cointel"],
					"tier": "uncommon",
					"fact": "An FBI program (1956–1971) that spied on and disrupted US political groups, exposed after activists took files from a Pennsylvania FBI office.",
					"source": "https://en.wikipedia.org/wiki/COINTELPRO"
				},
				{
					"text": "Project Blue Book",
					"aliases": ["blue book"],
					"tier": "uncommon",
					"fact": "The US Air Force's study of UFO reports, which ran from 1952 to 1969.",
					"source": "https://en.wikipedia.org/wiki/Project_Blue_Book"
				},
				{
					"text": "Operation Paperclip",
					"aliases": ["paperclip", "project paperclip"],
					"tier": "uncommon",
					"fact": "After WWII, the US secretly brought over German scientists, including former Nazi Party members, to work on American programs.",
					"source": "https://en.wikipedia.org/wiki/Operation_Paperclip"
				},
				{
					"text": "Operation Mincemeat",
					"aliases": ["mincemeat"],
					"tier": "uncommon",
					"fact": "In 1943, British intelligence floated a body carrying fake invasion plans off Spain, fooling Axis forces before the Allied landing in Sicily.",
					"source": "https://en.wikipedia.org/wiki/Operation_Mincemeat"
				},
				{
					"text": "Operation Mockingbird",
					"aliases": ["mockingbird"],
					"tier": "uncommon",
					"fact": "Cold War CIA efforts to influence domestic and foreign media outlets, investigated by the Senate's Church Committee in the 1970s.",
					"source": "https://en.wikipedia.org/wiki/Operation_Mockingbird"
				},
				{
					"text": "Project Sunshine",
					"aliases": ["sunshine"],
					"tier": "uncommon",
					"fact": "A secret 1950s Atomic Energy Commission study that collected human tissue worldwide to measure radioactive fallout from nuclear tests.",
					"source": "https://en.wikipedia.org/wiki/Project_Sunshine"
				},
				{
					"text": "Operation Ajax",
					"aliases": [
						"tpa jax",
						"tpajax",
						"1953 iran coup"
					],
					"tier": "uncommon",
					"fact": "A 1953 CIA and MI6 covert operation that helped overthrow Iran's elected prime minister Mohammad Mosaddegh, formally acknowledged in 2013.",
					"source": "https://en.wikipedia.org/wiki/1953_Iranian_coup_d%27%C3%A9tat"
				},
				{
					"text": "Ghost Army",
					"aliases": ["23rd headquarters special troops"],
					"tier": "uncommon",
					"fact": "A secret WWII US Army unit used inflatable tanks, fake radio chatter, and loudspeakers to deceive German forces, declassified in 1996.",
					"source": "https://en.wikipedia.org/wiki/Ghost_Army"
				},
				{
					"text": "Operation Fortitude",
					"aliases": ["fortitude"],
					"tier": "uncommon",
					"fact": "The Allied WWII deception campaign that convinced Nazi commanders D-Day would strike Calais rather than Normandy.",
					"source": "https://en.wikipedia.org/wiki/Operation_Fortitude"
				},
				{
					"text": "Operation Northwoods",
					"aliases": ["northwoods"],
					"tier": "rare",
					"fact": "A 1962 proposal from the Joint Chiefs of Staff to stage attacks blamed on Cuba to justify war. The Kennedy administration rejected it.",
					"source": "https://en.wikipedia.org/wiki/Operation_Northwoods"
				},
				{
					"text": "Stargate Project",
					"aliases": [
						"project stargate",
						"stargate",
						"star gate"
					],
					"tier": "rare",
					"fact": "A US Army and intelligence unit that studied psychic remote viewing for spying. It was shut down in 1995.",
					"source": "https://en.wikipedia.org/wiki/Stargate_Project"
				},
				{
					"text": "Operation Mongoose",
					"aliases": ["mongoose", "cuban project"],
					"tier": "rare",
					"fact": "A covert US campaign (1961–1962) to overthrow Fidel Castro's government in Cuba.",
					"source": "https://en.wikipedia.org/wiki/Operation_Mongoose"
				},
				{
					"text": "Acoustic Kitty",
					"aliases": ["operation acoustic kitty"],
					"tier": "rare",
					"fact": "A 1960s CIA project that implanted a microphone and radio transmitter inside a cat to eavesdrop on Soviet officials.",
					"source": "https://en.wikipedia.org/wiki/Acoustic_Kitty"
				},
				{
					"text": "Project Mogul",
					"aliases": ["mogul"],
					"tier": "rare",
					"fact": "A top-secret 1947 program launching high-altitude acoustic balloons to detect Soviet nuclear tests, later identified as the Roswell crash debris.",
					"source": "https://en.wikipedia.org/wiki/Project_Mogul"
				},
				{
					"text": "Project Iceworm",
					"aliases": ["iceworm", "camp century"],
					"tier": "rare",
					"fact": "A secret 1959 US Army plan to build a network of nuclear missile launch tunnels beneath the Greenland ice sheet.",
					"source": "https://en.wikipedia.org/wiki/Project_Iceworm"
				},
				{
					"text": "Project A119",
					"aliases": ["a119", "nuke the moon"],
					"tier": "rare",
					"fact": "A 1958 US Air Force feasibility study—involving young Carl Sagan—for detonating a nuclear bomb on the Moon as a show of force.",
					"source": "https://en.wikipedia.org/wiki/Project_A119"
				},
				{
					"text": "Operation Sea-Spray",
					"aliases": ["sea spray", "operation sea spray"],
					"tier": "rare",
					"fact": "In 1950, the US Navy secretly sprayed bacteria off San Francisco to test how vulnerable American cities were to biological attack.",
					"source": "https://en.wikipedia.org/wiki/Operation_Sea-Spray"
				},
				{
					"text": "Operation Gladio",
					"aliases": ["gladio"],
					"tier": "rare",
					"fact": "A clandestine NATO stay-behind network set up in Western Europe during the Cold War to resist a potential Soviet invasion.",
					"source": "https://en.wikipedia.org/wiki/Operation_Gladio"
				},
				{
					"text": "Operation Midnight Climax",
					"aliases": ["midnight climax"],
					"tier": "deep",
					"fact": "An MKUltra subproject in which CIA safehouses in San Francisco were used to dose unsuspecting men with LSD while agents watched.",
					"source": "https://en.wikipedia.org/wiki/Operation_Midnight_Climax"
				},
				{
					"text": "Project Azorian",
					"aliases": [
						"azorian",
						"project jennifer",
						"glomar explorer"
					],
					"tier": "deep",
					"fact": "A secret 1974 CIA effort to raise a sunken Soviet submarine, using a ship presented to the public as a deep-sea mining vessel.",
					"source": "https://en.wikipedia.org/wiki/Project_Azorian"
				},
				{
					"text": "Operation CHAOS",
					"aliases": [
						"chaos",
						"mhchaos",
						"operation mhchaos"
					],
					"tier": "deep",
					"fact": "A CIA program (1967–1974) that spied on Americans in the antiwar movement and other groups.",
					"source": "https://en.wikipedia.org/wiki/Operation_CHAOS"
				},
				{
					"text": "Operation Popeye",
					"aliases": ["popeye"],
					"tier": "deep",
					"fact": "A US cloud-seeding program during the Vietnam War meant to extend the monsoon season over enemy supply routes.",
					"source": "https://en.wikipedia.org/wiki/Operation_Popeye"
				},
				{
					"text": "Operation Ivy Bells",
					"aliases": ["ivy bells"],
					"tier": "deep",
					"fact": "In the 1970s, US submarines secretly clamped recording pods onto Soviet undersea military cables in the Sea of Okhotsk.",
					"source": "https://en.wikipedia.org/wiki/Operation_Ivy_Bells"
				},
				{
					"text": "Project Habakkuk",
					"aliases": ["habakkuk", "pykrete carrier"],
					"tier": "deep",
					"fact": "A WWII British plan to build a gigantic unsinkable aircraft carrier made from pykrete, a frozen mixture of wood pulp and ice.",
					"source": "https://en.wikipedia.org/wiki/Project_Habakkuk"
				},
				{
					"text": "Project Pigeon",
					"aliases": ["project orcon", "pigeon guided missile"],
					"tier": "deep",
					"fact": "Psychologist B. F. Skinner trained pigeons during WWII to peck at screens inside missile nose cones to steer bombs toward enemy ships.",
					"source": "https://en.wikipedia.org/wiki/Project_Pigeon"
				}
			]
		},
		{
			"id": "political-scandals",
			"prompt": "Name a political scandal",
			"category": "What Really Happened",
			"answers": [
				{
					"text": "Watergate",
					"aliases": ["watergate scandal"],
					"tier": "common",
					"fact": "A 1972 break-in at Democratic headquarters and its cover-up led to Richard Nixon's resignation in 1974.",
					"source": "https://en.wikipedia.org/wiki/Watergate_scandal"
				},
				{
					"text": "Clinton–Lewinsky scandal",
					"aliases": [
						"lewinsky",
						"monica lewinsky",
						"lewinsky scandal",
						"clinton lewinsky"
					],
					"tier": "common",
					"fact": "It led to Bill Clinton's impeachment by the House in 1998. The Senate acquitted him.",
					"source": "https://en.wikipedia.org/wiki/Lewinsky_scandal"
				},
				{
					"text": "Partygate",
					"aliases": ["downing street parties"],
					"tier": "common",
					"fact": "Revelations that UK government staff held gatherings at 10 Downing Street during COVID-19 lockdowns helped topple Prime Minister Boris Johnson.",
					"source": "https://en.wikipedia.org/wiki/Partygate"
				},
				{
					"text": "Panama Papers",
					"aliases": ["mossack fonseca"],
					"tier": "common",
					"fact": "In 2016, 11.5 million leaked files from a Panamanian law firm exposed offshore shell companies used by world leaders and elites.",
					"source": "https://en.wikipedia.org/wiki/Panama_Papers"
				},
				{
					"text": "Bridgegate",
					"aliases": ["fort lee lane closure", "chris christie bridge"],
					"tier": "common",
					"fact": "In 2013, aides to New Jersey Governor Chris Christie deliberately closed George Washington Bridge lanes, causing four days of gridlock.",
					"source": "https://en.wikipedia.org/wiki/Fort_Lee_lane_closure_scandal"
				},
				{
					"text": "Whitewater",
					"aliases": ["whitewater scandal", "whitewater controversy"],
					"tier": "common",
					"fact": "A 1990s investigation into Bill and Hillary Clinton's Arkansas real estate venture expanded into Kenneth Starr's broader inquiry.",
					"source": "https://en.wikipedia.org/wiki/Whitewater_controversy"
				},
				{
					"text": "George Santos fabrications",
					"aliases": ["george santos", "santos scandal"],
					"tier": "common",
					"fact": "In 2023, Representative George Santos became only the sixth member ever expelled from the US House after fabricating his biography and committing fraud.",
					"source": "https://en.wikipedia.org/wiki/George_Santos"
				},
				{
					"text": "Iran-Contra",
					"aliases": ["iran contra", "iran contra affair"],
					"tier": "uncommon",
					"fact": "Reagan administration officials secretly sold arms to Iran and used the money to fund Nicaraguan Contra rebels despite a congressional ban.",
					"source": "https://en.wikipedia.org/wiki/Iran%E2%80%93Contra_affair"
				},
				{
					"text": "Pentagon Papers",
					"aliases": ["the pentagon papers"],
					"tier": "uncommon",
					"fact": "A secret government history of the Vietnam War, leaked in 1971, that showed officials had misled the public.",
					"source": "https://en.wikipedia.org/wiki/Pentagon_Papers"
				},
				{
					"text": "Rod Blagojevich Senate seat scandal",
					"aliases": ["blagojevich", "rod blagojevich"],
					"tier": "uncommon",
					"fact": "Illinois Governor Rod Blagojevich was impeached and jailed after wiretaps caught him trying to sell Barack Obama's vacant US Senate seat.",
					"source": "https://en.wikipedia.org/wiki/Rod_Blagojevich_corruption_charges"
				},
				{
					"text": "Dreyfus affair",
					"aliases": ["alfred dreyfus", "dreyfus"],
					"tier": "uncommon",
					"fact": "The wrongful 1894 treason conviction of Jewish French artillery officer Alfred Dreyfus tore France apart for twelve years before his exoneration.",
					"source": "https://en.wikipedia.org/wiki/Dreyfus_affair"
				},
				{
					"text": "Chappaquiddick",
					"aliases": ["chappaquiddick incident", "ted kennedy"],
					"tier": "uncommon",
					"fact": "In 1969, Senator Ted Kennedy drove off a bridge on Chappaquiddick Island, resulting in Mary Jo Kopechne's drowning and a ten-hour delay reporting it.",
					"source": "https://en.wikipedia.org/wiki/Chappaquiddick_incident"
				},
				{
					"text": "Plame affair",
					"aliases": ["valerie plame", "scooter libby"],
					"tier": "uncommon",
					"fact": "In 2003, the identity of covert CIA officer Valerie Plame was leaked to the press, leading to the conviction of vice presidential aide Scooter Libby.",
					"source": "https://en.wikipedia.org/wiki/Plame_affair"
				},
				{
					"text": "Tammany Hall",
					"aliases": ["boss tweed", "william tweed"],
					"tier": "uncommon",
					"fact": "William 'Boss' Tweed's New York political machine siphoned tens of millions in public funds in the 1860s before cartoonist Thomas Nast helped bring him down.",
					"source": "https://en.wikipedia.org/wiki/Boss_Tweed"
				},
				{
					"text": "Bob Menendez gold bars scandal",
					"aliases": ["bob menendez", "menendez"],
					"tier": "uncommon",
					"fact": "In 2024, US Senator Bob Menendez was convicted of bribery after FBI agents found gold bars and $480,000 in cash hidden in his home.",
					"source": "https://en.wikipedia.org/wiki/Bob_Menendez"
				},
				{
					"text": "Operation Car Wash",
					"aliases": ["lava jato", "petrobras scandal"],
					"tier": "uncommon",
					"fact": "A massive Brazilian money-laundering investigation launched in 2014 implicated dozens of politicians and executives across Latin America.",
					"source": "https://en.wikipedia.org/wiki/Operation_Car_Wash"
				},
				{
					"text": "Teapot Dome",
					"aliases": ["teapot dome scandal"],
					"tier": "rare",
					"fact": "In the 1920s, Interior Secretary Albert Fall took bribes to lease federal oil reserves. He became the first cabinet member sent to prison.",
					"source": "https://en.wikipedia.org/wiki/Teapot_Dome_scandal"
				},
				{
					"text": "Profumo affair",
					"aliases": ["john profumo", "profumo"],
					"tier": "rare",
					"fact": "A 1963 British Cold War scandal involving War Secretary John Profumo shook Harold Macmillan's Conservative government.",
					"source": "https://en.wikipedia.org/wiki/Profumo_affair"
				},
				{
					"text": "Jack Abramoff lobbying scandal",
					"aliases": ["abramoff", "jack abramoff"],
					"tier": "rare",
					"fact": "In 2006, super-lobbyist Jack Abramoff pleaded guilty to fraud and conspiring to bribe public officials, resulting in 21 convictions.",
					"source": "https://en.wikipedia.org/wiki/Jack_Abramoff_Indian_lobbying_scandal"
				},
				{
					"text": "1MDB scandal",
					"aliases": [
						"1mdb",
						"jho low",
						"najib razak"
					],
					"tier": "rare",
					"fact": "Billions were looted from Malaysia's state development fund to finance yachts and Hollywood films, leading to former Prime Minister Najib Razak's imprisonment.",
					"source": "https://en.wikipedia.org/wiki/1Malaysia_Development_Berhad_scandal"
				},
				{
					"text": "Spiro Agnew bribery resignation",
					"aliases": ["spiro agnew", "agnew"],
					"tier": "rare",
					"fact": "In 1973, Vice President Spiro Agnew resigned after prosecutors uncovered cash kickbacks he accepted as Maryland governor and inside the White House.",
					"source": "https://en.wikipedia.org/wiki/Spiro_Agnew"
				},
				{
					"text": "Rainbow Warrior sinking",
					"aliases": ["rainbow warrior"],
					"tier": "rare",
					"fact": "In 1985, French intelligence agents bombed Greenpeace's flagship in Auckland Harbour, triggering an international scandal and ministerial resignations.",
					"source": "https://en.wikipedia.org/wiki/Sinking_of_the_Rainbow_Warrior"
				},
				{
					"text": "UK parliamentary expenses scandal",
					"aliases": ["duck house scandal", "mp expenses scandal"],
					"tier": "rare",
					"fact": "In 2009, leaked receipts revealed British MPs billing taxpayers for moat cleaning and an ornamental duck house, forcing scores to step down.",
					"source": "https://en.wikipedia.org/wiki/United_Kingdom_parliamentary_expenses_scandal"
				},
				{
					"text": "2016 South Korean political scandal",
					"aliases": ["park geun hye", "choi soon sil"],
					"tier": "rare",
					"fact": "Revelations that a private confidante edited presidential speeches and extorted corporations led to President Park Geun-hye's 2017 impeachment.",
					"source": "https://en.wikipedia.org/wiki/2016_South_Korean_political_scandal"
				},
				{
					"text": "Qatargate",
					"aliases": ["european parliament qatargate"],
					"tier": "rare",
					"fact": "In December 2022, Belgian police seized over €1.5 million in cash in raids probing alleged foreign lobbying inside the European Parliament.",
					"source": "https://en.wikipedia.org/wiki/Qatar_corruption_scandal_at_the_European_Parliament"
				},
				{
					"text": "Abscam",
					"aliases": ["abscam sting"],
					"tier": "deep",
					"fact": "A late-1970s FBI sting with a fake Arab sheikh that led to the convictions of a US senator and several congressmen for bribery.",
					"source": "https://en.wikipedia.org/wiki/Abscam"
				},
				{
					"text": "Whiskey Ring",
					"aliases": ["whiskey ring scandal", "whisky ring"],
					"tier": "deep",
					"fact": "In the 1870s, distillers and Treasury officials skimmed millions in liquor taxes during the Grant administration.",
					"source": "https://en.wikipedia.org/wiki/Whiskey_Ring"
				},
				{
					"text": "Crédit Mobilier scandal",
					"aliases": ["credit mobilier"],
					"tier": "deep",
					"fact": "A railroad construction company handed out its stock to members of Congress. It was exposed in 1872.",
					"source": "https://en.wikipedia.org/wiki/Cr%C3%A9dit_Mobilier_scandal"
				},
				{
					"text": "Keating Five",
					"aliases": ["keating 5"],
					"tier": "deep",
					"fact": "Five US senators were investigated in 1989 for intervening on behalf of savings-and-loan executive Charles Keating.",
					"source": "https://en.wikipedia.org/wiki/Keating_Five"
				},
				{
					"text": "Koreagate",
					"aliases": ["tongsun park"],
					"tier": "deep",
					"fact": "A 1976 scandal in which South Korean lobbyist Tongsun Park gave cash and gifts to US congressmen to influence defense policy.",
					"source": "https://en.wikipedia.org/wiki/Koreagate"
				},
				{
					"text": "Yazoo land scandal",
					"aliases": ["yazoo land fraud"],
					"tier": "deep",
					"fact": "In 1795, Georgia legislators accepted bribes to sell 35 million acres of western land for pennies an acre, sparking a landmark Supreme Court case.",
					"source": "https://en.wikipedia.org/wiki/Yazoo_land_scandal"
				},
				{
					"text": "Lockheed bribery scandals",
					"aliases": ["lockheed scandal", "tanaka lockheed"],
					"tier": "deep",
					"fact": "In the 1970s, aerospace giant Lockheed admitted paying millions in bribes to foreign officials, toppling Japan's former prime minister Kakuei Tanaka.",
					"source": "https://en.wikipedia.org/wiki/Lockheed_bribery_scandals"
				}
			]
		},
		{
			"id": "accidental-inventions",
			"prompt": "Name something invented by accident",
			"category": "Who Really Invented It",
			"answers": [
				{
					"text": "Microwave oven",
					"aliases": ["microwave", "microwaves"],
					"tier": "common",
					"fact": "Engineer Percy Spencer noticed a candy bar melting in his pocket while working near radar equipment in the 1940s.",
					"source": "https://en.wikipedia.org/wiki/Microwave_oven"
				},
				{
					"text": "Post-it Notes",
					"aliases": [
						"post it",
						"post its",
						"postit",
						"sticky notes",
						"post it notes"
					],
					"tier": "common",
					"fact": "Chemist Spencer Silver made a failed weak adhesive in 1968. It found its use years later as the Post-it Note.",
					"source": "https://en.wikipedia.org/wiki/Post-it_Note"
				},
				{
					"text": "Penicillin",
					"aliases": ["antibiotics"],
					"tier": "common",
					"fact": "In 1928, Alexander Fleming noticed that mold in a forgotten petri dish was killing bacteria.",
					"source": "https://en.wikipedia.org/wiki/Penicillin"
				},
				{
					"text": "Potato chips",
					"aliases": ["crisps", "saratoga chips"],
					"tier": "common",
					"fact": "Popular lore credits chef George Crum in 1853 with slicing potatoes paper-thin for a picky diner who complained his fries were too thick.",
					"source": "https://en.wikipedia.org/wiki/Potato_chip"
				},
				{
					"text": "Chocolate chip cookies",
					"aliases": ["toll house cookies"],
					"tier": "common",
					"fact": "In 1938, Ruth Wakefield chopped a Nestle chocolate bar into cookie dough expecting it to melt evenly, creating chunks instead.",
					"source": "https://en.wikipedia.org/wiki/Chocolate_chip_cookie"
				},
				{
					"text": "Popsicle",
					"aliases": ["popsicles", "ice pop"],
					"tier": "common",
					"fact": "In 1905, 11-year-old Frank Epperson accidentally left a cup of soda powder and water with a stirring stick outside on a freezing night.",
					"source": "https://en.wikipedia.org/wiki/Ice_pop"
				},
				{
					"text": "Velcro",
					"aliases": ["hook and loop"],
					"tier": "common",
					"fact": "Swiss engineer George de Mestral invented Velcro in 1941 after inspecting burdock burrs stuck to his dog's fur under a microscope.",
					"source": "https://en.wikipedia.org/wiki/Velcro"
				},
				{
					"text": "Super Glue",
					"aliases": [
						"superglue",
						"crazy glue",
						"krazy glue",
						"cyanoacrylate"
					],
					"tier": "uncommon",
					"fact": "Discovered in the 1940s while researchers were trying to make clear plastic gun sights. It was rejected at first for being too sticky.",
					"source": "https://en.wikipedia.org/wiki/Cyanoacrylate"
				},
				{
					"text": "Teflon",
					"aliases": [
						"ptfe",
						"nonstick coating",
						"non stick"
					],
					"tier": "uncommon",
					"fact": "In 1938, DuPont chemist Roy Plunkett found that a refrigerant gas had turned into a slippery white solid.",
					"source": "https://en.wikipedia.org/wiki/Polytetrafluoroethylene"
				},
				{
					"text": "Bubble Wrap",
					"aliases": ["bubblewrap"],
					"tier": "uncommon",
					"fact": "Engineers Alfred Fielding and Marc Chavannes first tried selling sealed plastic air bubbles in 1957 as textured 3D wallpaper.",
					"source": "https://en.wikipedia.org/wiki/Bubble_wrap"
				},
				{
					"text": "Silly Putty",
					"aliases": ["sillyputty"],
					"tier": "uncommon",
					"fact": "Created during WWII while trying to invent synthetic rubber, the bouncy silicone compound found fame as a toy in 1949.",
					"source": "https://en.wikipedia.org/wiki/Silly_Putty"
				},
				{
					"text": "Ice cream cone",
					"aliases": ["waffle cone"],
					"tier": "uncommon",
					"fact": "Popularized at the 1904 St. Louis World's Fair when an ice cream vendor ran out of bowls and teamed up with a neighboring waffle maker.",
					"source": "https://en.wikipedia.org/wiki/Ice_cream_cone"
				},
				{
					"text": "Coca-Cola",
					"aliases": ["coke"],
					"tier": "uncommon",
					"fact": "Pharmacist John Pemberton brewed a medicinal nerve tonic syrup in 1886 that became a global soda after being mixed with carbonated water.",
					"source": "https://en.wikipedia.org/wiki/Coca-Cola"
				},
				{
					"text": "Matches",
					"aliases": ["friction matches"],
					"tier": "uncommon",
					"fact": "English chemist John Walker invented friction matches in 1826 after scraping a chemical-coated stirring stick across his hearth and seeing it ignite.",
					"source": "https://en.wikipedia.org/wiki/Match"
				},
				{
					"text": "WD-40",
					"aliases": ["wd40"],
					"tier": "uncommon",
					"fact": "Its name stands for Water Displacement, 40th formula, originally developed in 1953 to stop Atlas nuclear missiles from rusting.",
					"source": "https://en.wikipedia.org/wiki/WD-40"
				},
				{
					"text": "Viagra",
					"aliases": ["sildenafil"],
					"tier": "uncommon",
					"fact": "Pfizer originally tested sildenafil in the 1990s as a treatment for high blood pressure and chest pain before discovering its unexpected side effect.",
					"source": "https://en.wikipedia.org/wiki/Sildenafil"
				},
				{
					"text": "Corn flakes",
					"aliases": ["cornflakes", "kelloggs corn flakes"],
					"tier": "rare",
					"fact": "Flaked cereal came out of an accident by the Kellogg brothers, who left cooked grain out and then rolled it anyway.",
					"source": "https://en.wikipedia.org/wiki/Corn_flakes"
				},
				{
					"text": "Play-Doh",
					"aliases": ["playdoh", "play doh"],
					"tier": "rare",
					"fact": "It was first sold as wallpaper cleaner before being remarketed as a children's toy.",
					"source": "https://en.wikipedia.org/wiki/Play-Doh"
				},
				{
					"text": "Slinky",
					"aliases": ["slinkies"],
					"tier": "rare",
					"fact": "Naval engineer Richard James got the idea after watching a spring fall off a shelf in 1943.",
					"source": "https://en.wikipedia.org/wiki/Slinky"
				},
				{
					"text": "X-rays",
					"aliases": [
						"xray",
						"x ray",
						"xrays",
						"x rays"
					],
					"tier": "rare",
					"fact": "In 1895, Wilhelm Röntgen noticed a screen glowing across his lab during cathode-ray experiments.",
					"source": "https://en.wikipedia.org/wiki/X-ray"
				},
				{
					"text": "Vulcanized rubber",
					"aliases": ["vulcanization", "vulcanized"],
					"tier": "rare",
					"fact": "Charles Goodyear said he discovered it in 1839 when a rubber-and-sulfur mix touched a hot stove.",
					"source": "https://en.wikipedia.org/wiki/Vulcanization"
				},
				{
					"text": "Dynamite",
					"aliases": ["nitroglycerin"],
					"tier": "rare",
					"fact": "Alfred Nobel stabilized volatile nitroglycerin after a leaking can soaked into absorbent diatomaceous earth packing material.",
					"source": "https://en.wikipedia.org/wiki/Dynamite"
				},
				{
					"text": "Stainless steel",
					"aliases": ["rustless steel"],
					"tier": "rare",
					"fact": "In 1913, metallurgist Harry Brearley tossed a failed chromium-steel gun barrel alloy into a scrap pile and noticed it never rusted.",
					"source": "https://en.wikipedia.org/wiki/Stainless_steel"
				},
				{
					"text": "Kevlar",
					"aliases": ["kevlar fiber"],
					"tier": "rare",
					"fact": "In 1965, chemist Stephanie Kwolek created an unusually cloudy polymer solution that a technician nearly refused to spin—producing a fiber five times stronger than steel.",
					"source": "https://en.wikipedia.org/wiki/Kevlar"
				},
				{
					"text": "Mauveine synthetic dye",
					"aliases": [
						"mauve",
						"purple dye",
						"mauveine"
					],
					"tier": "rare",
					"fact": "In 1856, 18-year-old William Henry Perkin tried synthesizing malaria medicine from coal tar and accidentally invented the first synthetic purple dye.",
					"source": "https://en.wikipedia.org/wiki/Mauveine"
				},
				{
					"text": "Saccharin",
					"aliases": ["sweet n low", "sweetnlow"],
					"tier": "deep",
					"fact": "In 1879, chemist Constantin Fahlberg noticed a sweet taste on his hands after lab work.",
					"source": "https://en.wikipedia.org/wiki/Saccharin"
				},
				{
					"text": "Safety glass",
					"aliases": ["laminated glass", "shatterproof glass"],
					"tier": "deep",
					"fact": "In 1903, chemist Édouard Bénédictus dropped a flask coated with plastic that cracked but didn't shatter.",
					"source": "https://en.wikipedia.org/wiki/Laminated_glass"
				},
				{
					"text": "Implantable pacemaker",
					"aliases": ["pacemaker", "pacemakers"],
					"tier": "deep",
					"fact": "Wilson Greatbatch installed the wrong resistor in a circuit, and it pulsed like a heartbeat.",
					"source": "https://en.wikipedia.org/wiki/Wilson_Greatbatch"
				},
				{
					"text": "Inkjet printer",
					"aliases": ["thermal inkjet"],
					"tier": "deep",
					"fact": "A Canon engineer accidentally touched a hot soldering iron to an ink-filled syringe in the 1970s, shooting a droplet across the room.",
					"source": "https://en.wikipedia.org/wiki/Inkjet_printing"
				},
				{
					"text": "Vaseline",
					"aliases": ["petroleum jelly"],
					"tier": "deep",
					"fact": "Chemist Robert Chesebrough refined rod wax scraped off 1859 oil rigs after seeing drillers rub it on cuts and burns.",
					"source": "https://en.wikipedia.org/wiki/Vaseline"
				},
				{
					"text": "Worcestershire sauce",
					"aliases": ["lea and perrins"],
					"tier": "deep",
					"fact": "Chemists John Lea and William Perrins abandoned a foul-tasting fermented fish mixture in a cellar, only to taste it years later and find it delicious.",
					"source": "https://en.wikipedia.org/wiki/Worcestershire_sauce"
				},
				{
					"text": "Bakelite",
					"aliases": ["first plastic"],
					"tier": "deep",
					"fact": "Trying to invent synthetic shellac in 1907, Leo Baekeland accidentally produced the world's first fully synthetic thermosetting plastic.",
					"source": "https://en.wikipedia.org/wiki/Bakelite"
				}
			]
		},
		{
			"id": "whistleblowers",
			"prompt": "Name a famous whistleblower",
			"category": "Whistleblowers",
			"answers": [
				{
					"text": "Edward Snowden",
					"aliases": ["snowden"],
					"tier": "common",
					"fact": "An NSA contractor who leaked documents about mass surveillance programs in 2013.",
					"source": "https://en.wikipedia.org/wiki/Edward_Snowden"
				},
				{
					"text": "Chelsea Manning",
					"aliases": ["manning", "bradley manning"],
					"tier": "common",
					"fact": "An Army intelligence analyst who leaked classified military and diplomatic records to WikiLeaks in 2010.",
					"source": "https://en.wikipedia.org/wiki/Chelsea_Manning"
				},
				{
					"text": "Erin Brockovich",
					"aliases": ["brockovich"],
					"tier": "common",
					"fact": "A legal clerk who helped uncover Pacific Gas & Electric's hexavalent chromium contamination in Hinkley, California, winning a $333 million settlement.",
					"source": "https://en.wikipedia.org/wiki/Erin_Brockovich"
				},
				{
					"text": "Julian Assange",
					"aliases": ["assange", "wikileaks"],
					"tier": "common",
					"fact": "Founder of WikiLeaks who published massive caches of leaked military and diplomatic cables, spending years in asylum and prison before a 2024 plea deal.",
					"source": "https://en.wikipedia.org/wiki/Julian_Assange"
				},
				{
					"text": "Alexander Vindman",
					"aliases": ["vindman"],
					"tier": "common",
					"fact": "A National Security Council official who testified before Congress in 2019 about a presidential phone call with Ukraine's president.",
					"source": "https://en.wikipedia.org/wiki/Alexander_Vindman"
				},
				{
					"text": "John Barnett",
					"aliases": ["barnett", "boeing whistleblower"],
					"tier": "common",
					"fact": "A 32-year Boeing quality manager who went public in 2019 with allegations of defective parts and rushed assembly on the 787 Dreamliner.",
					"source": "https://en.wikipedia.org/wiki/John_Barnett_(whistleblower)"
				},
				{
					"text": "Jose Canseco",
					"aliases": ["canseco"],
					"tier": "common",
					"fact": "The former MLB slugger exposed widespread steroid use across baseball in his 2005 tell-all book Juiced, later corroborated by the Mitchell Report.",
					"source": "https://en.wikipedia.org/wiki/Jose_Canseco"
				},
				{
					"text": "Daniel Ellsberg",
					"aliases": ["ellsberg"],
					"tier": "uncommon",
					"fact": "He leaked the Pentagon Papers in 1971. His Espionage Act case was dismissed in 1973 because of government misconduct.",
					"source": "https://en.wikipedia.org/wiki/Daniel_Ellsberg"
				},
				{
					"text": "Mark Felt",
					"aliases": [
						"deep throat",
						"felt",
						"w mark felt"
					],
					"tier": "uncommon",
					"fact": "The FBI's number two official was Deep Throat, the secret Watergate source. He revealed his identity in 2005.",
					"source": "https://en.wikipedia.org/wiki/Mark_Felt"
				},
				{
					"text": "Frances Haugen",
					"aliases": ["haugen"],
					"tier": "uncommon",
					"fact": "A former Facebook product manager who leaked internal research about the platform's harms in 2021.",
					"source": "https://en.wikipedia.org/wiki/Frances_Haugen"
				},
				{
					"text": "Reality Winner",
					"aliases": ["winner"],
					"tier": "uncommon",
					"fact": "An NSA contractor who leaked a report on Russian interference in the 2016 election. She was sentenced to more than five years in prison.",
					"source": "https://en.wikipedia.org/wiki/Reality_Winner"
				},
				{
					"text": "Tyler Shultz",
					"aliases": ["shultz", "theranos whistleblower"],
					"tier": "uncommon",
					"fact": "Grandson of former Secretary of State George Shultz, he blew the whistle on Theranos's fake blood tests despite fierce legal pressure.",
					"source": "https://en.wikipedia.org/wiki/Tyler_Shultz"
				},
				{
					"text": "Christopher Wylie",
					"aliases": ["wylie", "cambridge analytica whistleblower"],
					"tier": "uncommon",
					"fact": "A former Cambridge Analytica director of research who exposed in 2018 how millions of Facebook profiles were harvested without consent.",
					"source": "https://en.wikipedia.org/wiki/Christopher_Wylie"
				},
				{
					"text": "David Grusch",
					"aliases": ["grusch"],
					"tier": "uncommon",
					"fact": "A former Air Force intelligence officer who testified under oath before Congress in 2023 alleging undisclosed UAP recovery programs.",
					"source": "https://en.wikipedia.org/wiki/David_Grusch_UFO_whistleblower_claims"
				},
				{
					"text": "Erika Cheung",
					"aliases": ["cheung"],
					"tier": "uncommon",
					"fact": "A young lab associate who reported Theranos's failing Edison blood-testing machines to federal regulators, helping trigger the company's downfall.",
					"source": "https://en.wikipedia.org/wiki/Erika_Cheung"
				},
				{
					"text": "Linda Tripp",
					"aliases": ["tripp"],
					"tier": "uncommon",
					"fact": "A Pentagon civil servant whose secretly recorded phone conversations with Monica Lewinsky sparked the 1998 impeachment inquiry.",
					"source": "https://en.wikipedia.org/wiki/Linda_Tripp"
				},
				{
					"text": "Jeffrey Wigand",
					"aliases": ["wigand"],
					"tier": "rare",
					"fact": "A tobacco executive who went public in the 1990s about what his company knew about nicotine addiction.",
					"source": "https://en.wikipedia.org/wiki/Jeffrey_Wigand"
				},
				{
					"text": "Sherron Watkins",
					"aliases": ["watkins"],
					"tier": "rare",
					"fact": "An Enron vice president who warned CEO Kenneth Lay about accounting fraud in 2001.",
					"source": "https://en.wikipedia.org/wiki/Sherron_Watkins"
				},
				{
					"text": "Karen Silkwood",
					"aliases": ["silkwood"],
					"tier": "rare",
					"fact": "A plutonium plant worker who raised safety concerns. She died in a 1974 car crash on her way to meet a reporter.",
					"source": "https://en.wikipedia.org/wiki/Karen_Silkwood"
				},
				{
					"text": "Frank Serpico",
					"aliases": ["serpico"],
					"tier": "rare",
					"fact": "An NYPD officer who exposed widespread police corruption and testified before the Knapp Commission in 1971.",
					"source": "https://en.wikipedia.org/wiki/Frank_Serpico"
				},
				{
					"text": "Harry Markopolos",
					"aliases": ["markopolos"],
					"tier": "rare",
					"fact": "A financial investigator who repeatedly warned the SEC for nine years that Bernie Madoff's investment fund was a mathematical Ponzi scheme.",
					"source": "https://en.wikipedia.org/wiki/Harry_Markopolos"
				},
				{
					"text": "Coleen Rowley",
					"aliases": ["rowley"],
					"tier": "rare",
					"fact": "An FBI staff attorney who wrote a memo exposing pre-9/11 intelligence lapses and was named a 2002 Time Person of the Year.",
					"source": "https://en.wikipedia.org/wiki/Coleen_Rowley"
				},
				{
					"text": "Mordechai Vanunu",
					"aliases": ["vanunu"],
					"tier": "rare",
					"fact": "A former nuclear technician who leaked details of Israel's Dimona nuclear facility to the British press in 1986 and spent 18 years in prison.",
					"source": "https://en.wikipedia.org/wiki/Mordechai_Vanunu"
				},
				{
					"text": "Grigory Rodchenkov",
					"aliases": ["rodchenkov"],
					"tier": "rare",
					"fact": "The former head of Russia's anti-doping lab who exposed state-sponsored sample swapping at the 2014 Sochi Winter Olympics.",
					"source": "https://en.wikipedia.org/wiki/Grigory_Rodchenkov"
				},
				{
					"text": "Katharine Gun",
					"aliases": ["gun"],
					"tier": "rare",
					"fact": "A British GCHQ translator who leaked a 2003 NSA memo seeking surveillance on UN Security Council delegates ahead of the Iraq War.",
					"source": "https://en.wikipedia.org/wiki/Katharine_Gun"
				},
				{
					"text": "Peter Buxtun",
					"aliases": ["buxtun"],
					"tier": "deep",
					"fact": "A Public Health Service employee who exposed the Tuskegee syphilis study to the press in 1972.",
					"source": "https://en.wikipedia.org/wiki/Peter_Buxtun"
				},
				{
					"text": "Thomas Drake",
					"aliases": ["drake", "thomas andrews drake"],
					"tier": "deep",
					"fact": "An NSA senior executive who raised concerns about waste and privacy. His Espionage Act case collapsed in 2011.",
					"source": "https://en.wikipedia.org/wiki/Thomas_Andrews_Drake"
				},
				{
					"text": "Cynthia Cooper",
					"aliases": ["cooper"],
					"tier": "deep",
					"fact": "A WorldCom internal auditor who uncovered billions of dollars in accounting fraud in 2002.",
					"source": "https://en.wikipedia.org/wiki/Cynthia_Cooper_(accountant)"
				},
				{
					"text": "William Binney",
					"aliases": ["binney"],
					"tier": "deep",
					"fact": "A veteran NSA mathematician who resigned in 2001 and publicly warned that his own ThinThread software was repurposed for mass surveillance.",
					"source": "https://en.wikipedia.org/wiki/William_Binney_(intelligence_official)"
				},
				{
					"text": "Mark Klein",
					"aliases": ["klein", "room 641a"],
					"tier": "deep",
					"fact": "An AT&T technician who revealed Room 641A in San Francisco, where fiber-optic internet traffic was split directly to the NSA.",
					"source": "https://en.wikipedia.org/wiki/Mark_Klein"
				},
				{
					"text": "Roger Boisjoly",
					"aliases": ["boisjoly"],
					"tier": "deep",
					"fact": "A Morton Thiokol engineer who tried to stop the 1986 Space Shuttle Challenger launch over O-ring seals, then testified to the Rogers Commission.",
					"source": "https://en.wikipedia.org/wiki/Roger_Boisjoly"
				},
				{
					"text": "Hugh Thompson Jr.",
					"aliases": ["hugh thompson"],
					"tier": "deep",
					"fact": "A US Army helicopter pilot who landed between troops and civilians to halt the 1968 My Lai massacre and reported it to commanders.",
					"source": "https://en.wikipedia.org/wiki/Hugh_Thompson_Jr."
				}
			]
		},
		{
			"id": "companies-caught",
			"prompt": "Name a company that got caught hiding something",
			"category": "Cover-ups",
			"answers": [
				{
					"text": "Enron",
					"aliases": ["enron scandal"],
					"tier": "common",
					"fact": "Used accounting tricks to hide billions in debt, then collapsed in 2001.",
					"source": "https://en.wikipedia.org/wiki/Enron_scandal"
				},
				{
					"text": "Volkswagen",
					"aliases": [
						"vw",
						"dieselgate",
						"volkswagon"
					],
					"tier": "common",
					"fact": "Used software to cheat diesel emissions tests. It was exposed in 2015.",
					"source": "https://en.wikipedia.org/wiki/Volkswagen_emissions_scandal"
				},
				{
					"text": "Theranos",
					"aliases": ["elizabeth holmes"],
					"tier": "common",
					"fact": "Claimed its device could run many blood tests from a finger prick. Founder Elizabeth Holmes was convicted of fraud in 2022.",
					"source": "https://en.wikipedia.org/wiki/Theranos"
				},
				{
					"text": "Apple",
					"aliases": ["batterygate", "apple throttling"],
					"tier": "common",
					"fact": "In 2017, Apple admitted quietly throttling older iPhones with aging batteries via software updates, later paying up to $500 million to settle lawsuits.",
					"source": "https://en.wikipedia.org/wiki/Batterygate"
				},
				{
					"text": "BP",
					"aliases": ["british petroleum", "deepwater horizon"],
					"tier": "common",
					"fact": "After the 2010 Deepwater Horizon blowout, BP pleaded guilty to lying to Congress about how fast oil was gushing into the Gulf.",
					"source": "https://en.wikipedia.org/wiki/Deepwater_Horizon_oil_spill"
				},
				{
					"text": "Johnson & Johnson",
					"aliases": [
						"johnson and johnson",
						"j&j",
						"jnj"
					],
					"tier": "common",
					"fact": "Internal records surfaced in lawsuits showing the company knew for decades that some talc supplies had tested positive for trace asbestos.",
					"source": "https://en.wikipedia.org/wiki/Johnson_%26_Johnson"
				},
				{
					"text": "Uber",
					"aliases": ["uber data breach", "greyball"],
					"tier": "common",
					"fact": "In 2016, Uber secretly paid hackers $100,000 to delete stolen data of 57 million users and hid the breach for a year.",
					"source": "https://en.wikipedia.org/wiki/Uber#2016_data_breach_and_cover-up"
				},
				{
					"text": "Facebook",
					"aliases": ["meta", "cambridge analytica"],
					"tier": "uncommon",
					"fact": "The 2018 Cambridge Analytica scandal revealed that data from up to 87 million Facebook users had been harvested without consent.",
					"source": "https://en.wikipedia.org/wiki/Cambridge_Analytica"
				},
				{
					"text": "Purdue Pharma",
					"aliases": [
						"purdue",
						"oxycontin",
						"sackler",
						"sacklers"
					],
					"tier": "uncommon",
					"fact": "The maker of OxyContin pleaded guilty to federal charges over how it marketed the drug, in 2007 and again in 2020.",
					"source": "https://en.wikipedia.org/wiki/Purdue_Pharma"
				},
				{
					"text": "Wells Fargo",
					"aliases": ["wellsfargo"],
					"tier": "uncommon",
					"fact": "Employees opened millions of fake accounts to hit sales targets. The bank was fined in 2016.",
					"source": "https://en.wikipedia.org/wiki/Wells_Fargo_cross-selling_scandal"
				},
				{
					"text": "Boeing",
					"aliases": ["737 max", "boeing 737 max"],
					"tier": "uncommon",
					"fact": "In a 2021 settlement, Boeing admitted that employees misled the FAA about the 737 MAX, which was involved in two crashes that killed 346 people.",
					"source": "https://en.wikipedia.org/wiki/Boeing_737_MAX_groundings"
				},
				{
					"text": "Big Tobacco",
					"aliases": [
						"philip morris",
						"tobacco companies",
						"tobacco",
						"rj reynolds",
						"brown and williamson"
					],
					"tier": "uncommon",
					"fact": "Internal documents showed the tobacco industry knew about smoking's harms and addictiveness, leading to the 1998 Master Settlement Agreement.",
					"source": "https://en.wikipedia.org/wiki/Tobacco_Master_Settlement_Agreement"
				},
				{
					"text": "Exxon",
					"aliases": ["exxonmobil", "exxon mobil"],
					"tier": "uncommon",
					"fact": "Exxon's own scientists studied and modeled global warming in the 1970s and 80s, while the company publicly emphasized doubt.",
					"source": "https://en.wikipedia.org/wiki/ExxonMobil_climate_change_denial"
				},
				{
					"text": "General Motors",
					"aliases": ["gm", "gm ignition switch"],
					"tier": "uncommon",
					"fact": "GM waited over a decade to recall millions of cars with a faulty ignition switch that could shut off engines and disable airbags while driving.",
					"source": "https://en.wikipedia.org/wiki/General_Motors_ignition_switch_recalls"
				},
				{
					"text": "Equifax",
					"aliases": ["equifax breach"],
					"tier": "uncommon",
					"fact": "Hackers stole private data of 147 million people in 2017, and Equifax waited weeks to disclose it while executives sold company stock.",
					"source": "https://en.wikipedia.org/wiki/2017_Equifax_data_breach"
				},
				{
					"text": "PG&E",
					"aliases": ["pacific gas and electric", "pge"],
					"tier": "uncommon",
					"fact": "The California utility hid hexavalent chromium groundwater contamination in Hinkley and later pleaded guilty to safety violations behind deadly wildfires.",
					"source": "https://en.wikipedia.org/wiki/Pacific_Gas_and_Electric_Company"
				},
				{
					"text": "Ford",
					"aliases": ["ford pinto", "pinto"],
					"tier": "rare",
					"fact": "The 1970s Pinto's fuel tank could catch fire in rear-end crashes. Ford faced criminal charges over it and was acquitted in 1980.",
					"source": "https://en.wikipedia.org/wiki/Ford_Pinto"
				},
				{
					"text": "DuPont",
					"aliases": [
						"dupont c8",
						"c8",
						"pfoa"
					],
					"tier": "rare",
					"fact": "Lawsuits revealed DuPont knew about health risks of PFOA (C8), a chemical used in making Teflon.",
					"source": "https://en.wikipedia.org/wiki/Perfluorooctanoic_acid"
				},
				{
					"text": "WorldCom",
					"aliases": ["world com", "mci worldcom"],
					"tier": "rare",
					"fact": "An accounting fraud worth billions was uncovered in 2002, and the company went bankrupt.",
					"source": "https://en.wikipedia.org/wiki/WorldCom_scandal"
				},
				{
					"text": "Takata",
					"aliases": ["takata airbags"],
					"tier": "rare",
					"fact": "The airbag maker hid test data showing its inflators could explode and send shrapnel into drivers, triggering the largest auto recall in history.",
					"source": "https://en.wikipedia.org/wiki/Takata_Corporation"
				},
				{
					"text": "Sony BMG",
					"aliases": ["sony rootkit", "sony"],
					"tier": "rare",
					"fact": "In 2005, Sony secretly embedded hidden rootkit software on millions of music CDs that silently installed on Windows PCs to block copying.",
					"source": "https://en.wikipedia.org/wiki/Sony_BMG_copy_protection_rootkit_scandal"
				},
				{
					"text": "Lehman Brothers",
					"aliases": ["lehman", "repo 105"],
					"tier": "rare",
					"fact": "Before its historic 2008 collapse, Lehman Brothers used an accounting maneuver called Repo 105 to temporarily hide $50 billion in debt.",
					"source": "https://en.wikipedia.org/wiki/Bankruptcy_of_Lehman_Brothers"
				},
				{
					"text": "Nikola",
					"aliases": ["nikola motor", "trevor milton"],
					"tier": "rare",
					"fact": "Electric truck startup Nikola filmed a promotional video of a working hydrogen semi that was actually rolling downhill with no working engine.",
					"source": "https://en.wikipedia.org/wiki/Nikola_Corporation"
				},
				{
					"text": "3M",
					"aliases": ["scotchgard", "3m pfas"],
					"tier": "rare",
					"fact": "Internal memos showed 3M scientists found PFAS forever chemicals building up in human blood decades before phasing them out.",
					"source": "https://en.wikipedia.org/wiki/3M"
				},
				{
					"text": "Toyota",
					"aliases": ["toyota acceleration", "toyota recall"],
					"tier": "rare",
					"fact": "In 2014, Toyota paid a $1.2 billion criminal penalty for concealing safety defects behind unintended acceleration complaints.",
					"source": "https://en.wikipedia.org/wiki/2009%E2%80%932011_Toyota_vehicle_recalls"
				},
				{
					"text": "FTX",
					"aliases": [
						"sam bankman fried",
						"sbf",
						"alameda research"
					],
					"tier": "deep",
					"fact": "The crypto exchange secretly funneled $8 billion in customer funds to its sister trading firm Alameda Research before collapsing in November 2022.",
					"source": "https://en.wikipedia.org/wiki/Bankruptcy_of_FTX"
				},
				{
					"text": "Wirecard",
					"aliases": ["wirecard scandal"],
					"tier": "deep",
					"fact": "Germany's prized fintech giant collapsed in 2020 after auditors discovered €1.9 billion listed in Asian bank accounts simply did not exist.",
					"source": "https://en.wikipedia.org/wiki/Wirecard_scandal"
				},
				{
					"text": "Olympus",
					"aliases": ["olympus scandal"],
					"tier": "deep",
					"fact": "In 2011, newly appointed CEO Michael Woodford exposed a 13-year accounting cover-up hiding $1.7 billion in investment losses at the camera maker.",
					"source": "https://en.wikipedia.org/wiki/Olympus_scandal"
				},
				{
					"text": "Luckin Coffee",
					"aliases": ["luckin"],
					"tier": "deep",
					"fact": "China's fast-growing Starbucks rival was delisted from Nasdaq in 2020 after investigators proved it fabricated over $300 million in fake sales.",
					"source": "https://en.wikipedia.org/wiki/Luckin_Coffee"
				},
				{
					"text": "Bre-X",
					"aliases": ["bre x", "busang gold"],
					"tier": "deep",
					"fact": "A Canadian mining company soared to a $6 billion valuation claiming a massive Indonesian gold strike before geologists found samples had been salted with gold dust.",
					"source": "https://en.wikipedia.org/wiki/Bre-X"
				},
				{
					"text": "Arthur Andersen",
					"aliases": ["andersen"],
					"tier": "deep",
					"fact": "Once one of the Big Five accounting firms, it collapsed after employees shredded tons of Enron audit documents ahead of SEC investigators.",
					"source": "https://en.wikipedia.org/wiki/Arthur_Andersen"
				},
				{
					"text": "News of the World",
					"aliases": ["news international", "phone hacking scandal"],
					"tier": "deep",
					"fact": "Rupert Murdoch shut down the 168-year-old British tabloid in 2011 after journalists were caught hacking voicemails of celebrities and crime victims.",
					"source": "https://en.wikipedia.org/wiki/News_International_phone_hacking_scandal"
				}
			]
		},
		{
			"id": "inventors",
			"prompt": "Name a famous inventor",
			"category": "Who Really Invented It",
			"answers": [
				{
					"text": "Thomas Edison",
					"aliases": ["edison"],
					"tier": "common",
					"fact": "He held 1,093 US patents and ran an invention factory at Menlo Park with a team of workers.",
					"source": "https://en.wikipedia.org/wiki/Thomas_Edison"
				},
				{
					"text": "Nikola Tesla",
					"aliases": ["tesla"],
					"tier": "common",
					"fact": "Pioneered the AC power system that runs the grid today. He died broke in a New York hotel room in 1943.",
					"source": "https://en.wikipedia.org/wiki/Nikola_Tesla"
				},
				{
					"text": "Alexander Graham Bell",
					"aliases": ["graham bell", "bell"],
					"tier": "common",
					"fact": "He got the first US telephone patent in 1876. Italian inventor Antonio Meucci had done earlier work, which the US House honored in 2002.",
					"source": "https://en.wikipedia.org/wiki/Alexander_Graham_Bell"
				},
				{
					"text": "Wright brothers",
					"aliases": [
						"orville wright",
						"wilbur wright",
						"the wrights",
						"wright"
					],
					"tier": "common",
					"fact": "Bicycle shop owners who made the first powered, controlled airplane flight in 1903.",
					"source": "https://en.wikipedia.org/wiki/Wright_brothers"
				},
				{
					"text": "Benjamin Franklin",
					"aliases": ["ben franklin", "franklin"],
					"tier": "common",
					"fact": "Invented the lightning rod and bifocals, and chose not to patent his inventions.",
					"source": "https://en.wikipedia.org/wiki/Benjamin_Franklin"
				},
				{
					"text": "Leonardo da Vinci",
					"aliases": [
						"da vinci",
						"davinci",
						"leonardo"
					],
					"tier": "common",
					"fact": "He sketched flying machines and other inventions, but most of them were never built in his lifetime.",
					"source": "https://en.wikipedia.org/wiki/Leonardo_da_Vinci"
				},
				{
					"text": "Johannes Gutenberg",
					"aliases": ["gutenberg"],
					"tier": "common",
					"fact": "His 1440s movable-type printing press sparked a European information revolution, though creditors later seized his workshop.",
					"source": "https://en.wikipedia.org/wiki/Johannes_Gutenberg"
				},
				{
					"text": "Steve Jobs",
					"aliases": ["jobs"],
					"tier": "common",
					"fact": "Apple's co-founder is listed as a primary or co-inventor on more than 300 US patents, including design patents for the iPhone and glass staircases.",
					"source": "https://en.wikipedia.org/wiki/Steve_Jobs"
				},
				{
					"text": "Henry Ford",
					"aliases": ["ford"],
					"tier": "uncommon",
					"fact": "He didn't invent the car. He made it affordable by introducing the moving assembly line for cars in 1913.",
					"source": "https://en.wikipedia.org/wiki/Henry_Ford"
				},
				{
					"text": "George Washington Carver",
					"aliases": ["carver", "george carver"],
					"tier": "uncommon",
					"fact": "He developed hundreds of uses for peanuts, but he did NOT invent peanut butter. That's a myth.",
					"source": "https://en.wikipedia.org/wiki/George_Washington_Carver"
				},
				{
					"text": "Grace Hopper",
					"aliases": ["hopper", "admiral hopper"],
					"tier": "uncommon",
					"fact": "A computing pioneer who built early compilers. Her team logged a real moth found in a computer in 1947 as an actual bug.",
					"source": "https://en.wikipedia.org/wiki/Grace_Hopper"
				},
				{
					"text": "James Watt",
					"aliases": ["watt"],
					"tier": "uncommon",
					"fact": "His separate condenser transformed the steam engine into the workhorse of the Industrial Revolution, giving his name to the unit of power.",
					"source": "https://en.wikipedia.org/wiki/James_Watt"
				},
				{
					"text": "Eli Whitney",
					"aliases": ["whitney"],
					"tier": "uncommon",
					"fact": "He patented the cotton gin in 1794 and later popularized interchangeable parts for US musket manufacturing.",
					"source": "https://en.wikipedia.org/wiki/Eli_Whitney"
				},
				{
					"text": "Samuel Morse",
					"aliases": ["morse"],
					"tier": "uncommon",
					"fact": "A portrait painter who co-developed the single-wire telegraph and Morse code after missing his wife's final days due to slow mail.",
					"source": "https://en.wikipedia.org/wiki/Samuel_Morse"
				},
				{
					"text": "Tim Berners-Lee",
					"aliases": ["berners lee", "berners-lee"],
					"tier": "uncommon",
					"fact": "He invented the World Wide Web at CERN in 1989 and gave the protocol to the world royalty-free.",
					"source": "https://en.wikipedia.org/wiki/Tim_Berners-Lee"
				},
				{
					"text": "Guglielmo Marconi",
					"aliases": ["marconi"],
					"tier": "uncommon",
					"fact": "He pioneered long-distance radio transmission and shared the 1909 Nobel Prize in Physics, sending the first transatlantic wireless signal in 1901.",
					"source": "https://en.wikipedia.org/wiki/Guglielmo_Marconi"
				},
				{
					"text": "Alfred Nobel",
					"aliases": ["nobel"],
					"tier": "uncommon",
					"fact": "The inventor of dynamite held 355 patents and left his fortune to establish the Nobel Prizes after a premature obituary criticized his legacy.",
					"source": "https://en.wikipedia.org/wiki/Alfred_Nobel"
				},
				{
					"text": "Steve Wozniak",
					"aliases": ["wozniak", "woz"],
					"tier": "uncommon",
					"fact": "He single-handedly designed the Apple I and Apple II computers, launching the personal computer boom of the late 1970s.",
					"source": "https://en.wikipedia.org/wiki/Steve_Wozniak"
				},
				{
					"text": "Hedy Lamarr",
					"aliases": ["lamarr"],
					"tier": "rare",
					"fact": "A Hollywood star who co-patented a frequency-hopping system in 1942, an idea later used in wireless communication.",
					"source": "https://en.wikipedia.org/wiki/Hedy_Lamarr"
				},
				{
					"text": "Garrett Morgan",
					"aliases": ["morgan"],
					"tier": "rare",
					"fact": "He patented a three-position traffic signal in 1923 and a smoke hood used in a 1916 tunnel rescue.",
					"source": "https://en.wikipedia.org/wiki/Garrett_Morgan"
				},
				{
					"text": "Philo Farnsworth",
					"aliases": ["farnsworth"],
					"tier": "rare",
					"fact": "He conceived the first fully electronic television system at age 14 while plowing straight rows on his family's Idaho farm.",
					"source": "https://en.wikipedia.org/wiki/Philo_Farnsworth"
				},
				{
					"text": "Madam C. J. Walker",
					"aliases": [
						"madam cj walker",
						"cj walker",
						"madame cj walker"
					],
					"tier": "rare",
					"fact": "She built a hair-care empire and is widely cited as America's first female self-made millionaire.",
					"source": "https://en.wikipedia.org/wiki/Madam_C._J._Walker"
				},
				{
					"text": "Archimedes",
					"aliases": ["archimedes of syracuse"],
					"tier": "rare",
					"fact": "The ancient Greek mathematician designed water screws, compound pulleys, and war machines to defend Syracuse from Roman ships.",
					"source": "https://en.wikipedia.org/wiki/Archimedes"
				},
				{
					"text": "Charles Babbage",
					"aliases": ["babbage"],
					"tier": "rare",
					"fact": "He designed the mechanical Analytical Engine in the 1830s, laying out the core architecture of programmable computers a century early.",
					"source": "https://en.wikipedia.org/wiki/Charles_Babbage"
				},
				{
					"text": "Louis Braille",
					"aliases": ["braille"],
					"tier": "rare",
					"fact": "Blinded at age three, he invented the six-dot tactile reading system at age 15, adapting a French military night-writing code.",
					"source": "https://en.wikipedia.org/wiki/Louis_Braille"
				},
				{
					"text": "Karl Benz",
					"aliases": ["benz", "carl benz"],
					"tier": "rare",
					"fact": "He patented the Benz Patent-Motorwagen in 1886, widely regarded as the first practical gasoline-powered automobile.",
					"source": "https://en.wikipedia.org/wiki/Karl_Benz"
				},
				{
					"text": "Ada Lovelace",
					"aliases": ["lovelace"],
					"tier": "rare",
					"fact": "In 1843, she published the first algorithm intended for Charles Babbage's Analytical Engine, foreseeing computers composing music and graphics.",
					"source": "https://en.wikipedia.org/wiki/Ada_Lovelace"
				},
				{
					"text": "Thomas Midgley Jr.",
					"aliases": ["thomas midgley", "midgley"],
					"tier": "deep",
					"fact": "He gave the world both leaded gasoline and the CFCs that damaged the ozone layer.",
					"source": "https://en.wikipedia.org/wiki/Thomas_Midgley_Jr."
				},
				{
					"text": "Stephanie Kwolek",
					"aliases": ["kwolek"],
					"tier": "deep",
					"fact": "A DuPont chemist who invented Kevlar in 1965, the lightweight fiber now used in body armor, tires, and spacecraft.",
					"source": "https://en.wikipedia.org/wiki/Stephanie_Kwolek"
				},
				{
					"text": "Lewis Latimer",
					"aliases": ["latimer"],
					"tier": "deep",
					"fact": "A self-taught draftsman who patented a longer-lasting carbon light-bulb filament and drew the patent diagrams for Bell's telephone.",
					"source": "https://en.wikipedia.org/wiki/Lewis_Howard_Latimer"
				},
				{
					"text": "Mary Anderson",
					"aliases": ["anderson"],
					"tier": "deep",
					"fact": "She patented the first operational windshield wiper in 1903 after riding a sleet-blinded New York streetcar, though carmakers initially dismissed it.",
					"source": "https://en.wikipedia.org/wiki/Mary_Anderson_(inventor)"
				},
				{
					"text": "Nils Bohlin",
					"aliases": ["bohlin"],
					"tier": "deep",
					"fact": "A Volvo engineer who invented the modern three-point seatbelt in 1959; Volvo opened the patent for free to every automaker.",
					"source": "https://en.wikipedia.org/wiki/Nils_Bohlin"
				},
				{
					"text": "Cai Lun",
					"aliases": ["tsai lun"],
					"tier": "deep",
					"fact": "A Han dynasty court official credited around 105 CE with standardizing papermaking from mulberry bark, hemp, rags, and fishing nets.",
					"source": "https://en.wikipedia.org/wiki/Cai_Lun"
				},
				{
					"text": "Marion Donovan",
					"aliases": ["donovan"],
					"tier": "deep",
					"fact": "Using a shower curtain and a sewing machine in 1946, she invented the waterproof diaper cover and paved the way for disposable diapers.",
					"source": "https://en.wikipedia.org/wiki/Marion_Donovan"
				}
			]
		},
		{
			"id": "once-legal",
			"prompt": "Name something that used to be legal (or sold in stores) that's wild now",
			"category": "Not Advertised",
			"answers": [
				{
					"text": "Cocaine in Coca-Cola",
					"aliases": [
						"cocaine",
						"coke with cocaine",
						"coca cola cocaine"
					],
					"keywords": [["coca", "cocaine"], ["coke", "cocaine"]],
					"tier": "common",
					"fact": "Coca-Cola's original recipe contained coca leaf extract, the source of cocaine. It was effectively removed around 1903.",
					"source": "https://en.wikipedia.org/wiki/Coca-Cola"
				},
				{
					"text": "Smoking on airplanes",
					"aliases": ["cigarettes on planes", "airplane smoking"],
					"keywords": [["smok", "plane"], ["smok", "flight"]],
					"tier": "common",
					"fact": "Passengers could light cigarettes in-flight on US domestic trips until Congress banned smoking on most flights in 1990.",
					"source": "https://en.wikipedia.org/wiki/Inflight_smoking"
				},
				{
					"text": "Lawn darts",
					"aliases": ["jarts"],
					"keywords": [["lawn", "dart"], ["jarts"]],
					"tier": "common",
					"fact": "Heavy steel-tipped backyard throwing darts were banned from US stores in 1988 after causing thousands of emergency room injuries.",
					"source": "https://en.wikipedia.org/wiki/Lawn_darts"
				},
				{
					"text": "Driving without seatbelts",
					"aliases": ["no seatbelts", "seatbelts optional"],
					"keywords": [["seatbelt"], ["seat belt"]],
					"tier": "common",
					"fact": "Seatbelts were not mandatory in US cars until 1968, and New York didn't pass the first state seatbelt law until 1984.",
					"source": "https://en.wikipedia.org/wiki/Seat_belt_legislation_in_the_United_States"
				},
				{
					"text": "Mercury thermometers",
					"aliases": ["mercury in toys", "mercury"],
					"keywords": [["mercury"]],
					"tier": "common",
					"fact": "Glass fever thermometers filled with liquid mercury were standard in home medicine cabinets until states began banning them in the early 2000s.",
					"source": "https://en.wikipedia.org/wiki/Mercury-in-glass_thermometer"
				},
				{
					"text": "Kinder Surprise eggs in the US",
					"aliases": ["kinder eggs", "kinder surprise"],
					"keywords": [["kinder"]],
					"tier": "common",
					"fact": "Chocolate eggs containing small plastic toys inside are banned from import in the US under a 1938 food safety law.",
					"source": "https://en.wikipedia.org/wiki/Kinder_Surprise"
				},
				{
					"text": "Drinking and driving open containers",
					"aliases": ["drinking while driving", "drunk driving"],
					"keywords": [["drinking", "driving"]],
					"tier": "common",
					"fact": "Well into the 1970s and 1980s, several US states still allowed drivers to sip open alcoholic drinks as long as they stayed below legal limits.",
					"source": "https://en.wikipedia.org/wiki/United_States_open-container_laws"
				},
				{
					"text": "Heroin cough medicine",
					"aliases": ["heroin"],
					"keywords": [["heroin"]],
					"tier": "uncommon",
					"fact": "Starting in 1898, Bayer marketed heroin as a non-addictive cough suppressant.",
					"source": "https://en.wikipedia.org/wiki/Heroin"
				},
				{
					"text": "Leaded gasoline",
					"aliases": [
						"leaded gas",
						"lead gas",
						"tetraethyllead"
					],
					"keywords": [["lead", "gas"]],
					"tier": "uncommon",
					"fact": "Leaded gasoline was banned for US cars in 1996.",
					"source": "https://en.wikipedia.org/wiki/Tetraethyllead"
				},
				{
					"text": "Lead paint",
					"aliases": ["lead based paint"],
					"keywords": [["lead", "paint"]],
					"tier": "uncommon",
					"fact": "Lead-based paint was banned for US homes in 1978.",
					"source": "https://en.wikipedia.org/wiki/Lead_paint"
				},
				{
					"text": "DDT",
					"aliases": ["ddt pesticide"],
					"tier": "uncommon",
					"fact": "This pesticide was sprayed widely, even around people, before being banned for most US uses in 1972.",
					"source": "https://en.wikipedia.org/wiki/DDT"
				},
				{
					"text": "Cigarette ads on TV",
					"aliases": ["tv cigarette ads", "cigarette commercials"],
					"keywords": [
						["cigarette", "ad"],
						["cigarette", "commercial"],
						["tobacco", "ad"]
					],
					"tier": "uncommon",
					"fact": "Cigarette commercials were on US TV until a federal ban took effect in 1971.",
					"source": "https://en.wikipedia.org/wiki/Public_Health_Cigarette_Smoking_Act"
				},
				{
					"text": "Four Loko with caffeine",
					"aliases": ["four loko", "caffeinated alcohol"],
					"keywords": [["four loko"]],
					"tier": "uncommon",
					"fact": "The original high-alcohol energy drink sparked college hospitalizations before the FDA effectively forced caffeine out of the recipe in 2010.",
					"source": "https://en.wikipedia.org/wiki/Four_Loko"
				},
				{
					"text": "Child labor in factories",
					"aliases": ["child labor"],
					"keywords": [["child", "labor"]],
					"tier": "uncommon",
					"fact": "Children worked in US coal mines and textile mills until the Fair Labor Standards Act finally set federal limits in 1938.",
					"source": "https://en.wikipedia.org/wiki/Child_labor_laws_in_the_United_States"
				},
				{
					"text": "Smoking in hospitals",
					"aliases": ["hospital smoking"],
					"keywords": [["smok", "hospital"]],
					"tier": "uncommon",
					"fact": "US hospitals sold cigarettes in gift shops and had smoking lounges until the Joint Commission required smoke-free hospitals in 1993.",
					"source": "https://en.wikipedia.org/wiki/Smoking_ban"
				},
				{
					"text": "Absinthe",
					"aliases": ["green fairy"],
					"tier": "uncommon",
					"fact": "Blamed for hallucinations across Europe and America, the emerald wormwood liquor was banned in the US from 1912 until 2007.",
					"source": "https://en.wikipedia.org/wiki/Absinthe"
				},
				{
					"text": "Asbestos",
					"aliases": ["asbestos snow", "asbestos insulation"],
					"tier": "rare",
					"fact": "Used everywhere in buildings and even fake Christmas snow for decades. The EPA banned the last type still in use in 2024.",
					"source": "https://en.wikipedia.org/wiki/Asbestos"
				},
				{
					"text": "Radium products",
					"aliases": [
						"radium water",
						"radithor",
						"radium"
					],
					"keywords": [["radium"]],
					"tier": "rare",
					"fact": "Radioactive health drinks like Radithor were sold in the 1920s. One famous user died of radiation poisoning in 1932.",
					"source": "https://en.wikipedia.org/wiki/Radithor"
				},
				{
					"text": "Laudanum",
					"aliases": ["opium tincture"],
					"tier": "rare",
					"fact": "An opium-based medicine that was sold freely for all kinds of complaints in the 1800s.",
					"source": "https://en.wikipedia.org/wiki/Laudanum"
				},
				{
					"text": "Shoe-fitting X-ray machines",
					"aliases": ["shoe store xray", "fluoroscope"],
					"keywords": [["shoe", "ray"], ["fluoroscope"]],
					"tier": "rare",
					"fact": "From the 1920s to the 1950s, shoe stores let kids stick their feet into unshielded X-ray cabinets just to check shoe fit.",
					"source": "https://en.wikipedia.org/wiki/Shoe-fitting_fluoroscope"
				},
				{
					"text": "Atomic Energy Lab toy kit",
					"aliases": [
						"gilbert u 238",
						"uranium toy",
						"atomic energy lab"
					],
					"keywords": [["uranium", "toy"], ["atomic", "lab"]],
					"tier": "rare",
					"fact": "In 1950, the A. C. Gilbert Company sold a children's chemistry set containing real radioactive uranium ore samples and a Geiger counter.",
					"source": "https://en.wikipedia.org/wiki/Gilbert_U-238_Atomic_Energy_Laboratory"
				},
				{
					"text": "Lithium in 7 Up",
					"aliases": ["7 up lithium", "bib label lithiated lemon lime"],
					"keywords": [["lithium", "7"], ["lithiated"]],
					"tier": "rare",
					"fact": "7 Up launched in 1929 as Bib-Label Lithiated Lemon-Lime Soda containing lithium citrate, a mood-stabilizing drug removed in 1948.",
					"source": "https://en.wikipedia.org/wiki/7_Up"
				},
				{
					"text": "Dueling",
					"aliases": ["pistol duel", "duels"],
					"tier": "rare",
					"fact": "Settling disputes of honor with pistols was legally tolerated or lightly punished in parts of early America before states outlawed it in the 1800s.",
					"source": "https://en.wikipedia.org/wiki/Duel"
				},
				{
					"text": "Buckyballs magnetic desk toys",
					"aliases": ["buckyballs", "rare earth magnets"],
					"keywords": [["buckyballs"]],
					"tier": "rare",
					"fact": "Tiny high-powered neodymium magnet spheres were pulled from US shelves in 2012 after children swallowed them and suffered severe internal injuries.",
					"source": "https://en.wikipedia.org/wiki/Neodymium_magnet_toys"
				},
				{
					"text": "Ephedra diet pills",
					"aliases": ["ephedra", "ephedrine"],
					"tier": "rare",
					"fact": "Sold over the counter as weight-loss and energy boosters in the 1990s until the FDA banned ephedra supplements in 2004.",
					"source": "https://en.wikipedia.org/wiki/Ephedra_(medicine)"
				},
				{
					"text": "Mrs. Winslow's Soothing Syrup",
					"aliases": [
						"mrs winslows soothing syrup",
						"soothing syrup",
						"winslows syrup"
					],
					"keywords": [["soothing", "syrup"]],
					"tier": "deep",
					"fact": "A syrup for teething babies that contained morphine.",
					"source": "https://en.wikipedia.org/wiki/Mrs._Winslow%27s_Soothing_Syrup"
				},
				{
					"text": "Mailing children via parcel post",
					"aliases": ["parcel post babies", "mailing babies"],
					"keywords": [["mail", "child"], ["mail", "bab"]],
					"tier": "deep",
					"fact": "Briefly after US Parcel Post launched in 1913, a handful of parents mailed toddlers to relatives with postage stamps before the postmaster banned it.",
					"source": "https://en.wikipedia.org/wiki/Parcel_post"
				},
				{
					"text": "Arsenic green wallpaper",
					"aliases": [
						"scheeles green",
						"paris green",
						"arsenic wallpaper"
					],
					"keywords": [["arsenic", "wallpaper"], ["scheele"]],
					"tier": "deep",
					"fact": "Victorian homes glowed with vibrant Scheele's Green wallpaper dyed with copper arsenite, which released toxic fumes in damp rooms.",
					"source": "https://en.wikipedia.org/wiki/Scheele%27s_green"
				},
				{
					"text": "Baby cages on apartment windows",
					"aliases": ["window baby cage", "baby cage"],
					"keywords": [["baby", "cage"]],
					"tier": "deep",
					"fact": "In the 1930s, wire cages bolted outside high-rise London apartment windows were distributed to give urban infants fresh air and sunlight.",
					"source": "https://en.wikipedia.org/wiki/Baby_cage"
				},
				{
					"text": "DNP weight-loss pills",
					"aliases": ["dnp", "dinitrophenol"],
					"keywords": [["dinitrophenol"]],
					"tier": "deep",
					"fact": "Sold in 1930s pharmacies as a miracle fat burner, industrial chemical 2,4-dinitrophenol literally overheated users from within before the FDA banned it in 1938.",
					"source": "https://en.wikipedia.org/wiki/2,4-Dinitrophenol"
				},
				{
					"text": "Fiestaware uranium glaze",
					"aliases": [
						"fiestaware",
						"uranium glass",
						"radioactive plates"
					],
					"keywords": [["fiestaware"], ["uranium", "glaze"]],
					"tier": "deep",
					"fact": "Red-orange Fiesta dinnerware made between 1936 and 1943 used real uranium oxide in its glaze, making plates click loudly on a Geiger counter.",
					"source": "https://en.wikipedia.org/wiki/Fiesta_(dinnerware)"
				},
				{
					"text": "Lobotomy",
					"aliases": ["frontal lobotomy", "ice pick lobotomy"],
					"tier": "deep",
					"fact": "Tens of thousands of psychiatric lobotomies were performed legally in the 1940s and 1950s, even winning its pioneer a 1949 Nobel Prize.",
					"source": "https://en.wikipedia.org/wiki/Lobotomy"
				}
			]
		},
		{
			"id": "secret-societies",
			"prompt": "Name a secret society or private club of powerful people",
			"category": "Circles",
			"answers": [
				{
					"text": "Freemasons",
					"aliases": [
						"freemasonry",
						"masons",
						"the masons"
					],
					"tier": "common",
					"fact": "A fraternal order traced to London in 1717. George Washington was a member.",
					"source": "https://en.wikipedia.org/wiki/Freemasonry"
				},
				{
					"text": "Illuminati",
					"aliases": ["the illuminati", "bavarian illuminati"],
					"tier": "common",
					"fact": "The real Bavarian Illuminati was founded in 1776 and banned by 1785. Most modern claims about it are myths.",
					"source": "https://en.wikipedia.org/wiki/Illuminati"
				},
				{
					"text": "World Economic Forum",
					"aliases": ["davos", "wef"],
					"tier": "common",
					"fact": "Every January, billionaires, prime ministers, and central bankers gather behind heavy security at the Swiss ski resort of Davos.",
					"source": "https://en.wikipedia.org/wiki/World_Economic_Forum"
				},
				{
					"text": "Augusta National Golf Club",
					"aliases": ["augusta national", "the masters club"],
					"tier": "common",
					"fact": "Home of the Masters Tournament, this invitation-only Georgia club keeps its roughly 300-person membership list strictly private.",
					"source": "https://en.wikipedia.org/wiki/Augusta_National_Golf_Club"
				},
				{
					"text": "Club 33",
					"aliases": ["disney club 33"],
					"tier": "common",
					"fact": "Disneyland's hidden, members-only fine dining club behind an unmarked door in New Orleans Square has a famously long multi-year waitlist.",
					"source": "https://en.wikipedia.org/wiki/Club_33"
				},
				{
					"text": "Mafia",
					"aliases": [
						"cosa nostra",
						"la cosa nostra",
						"sicilian mafia"
					],
					"tier": "common",
					"fact": "The Sicilian Cosa Nostra operated under a strict code of silence called omertà and formal blood-oath initiation rituals.",
					"source": "https://en.wikipedia.org/wiki/Sicilian_Mafia"
				},
				{
					"text": "Yakuza",
					"aliases": ["boryokudan"],
					"tier": "common",
					"fact": "Japan's organized crime syndicates trace rituals back to Edo-period peddlers and gamblers, complete with elaborate full-body tattoos.",
					"source": "https://en.wikipedia.org/wiki/Yakuza"
				},
				{
					"text": "Skull and Bones",
					"aliases": ["skull & bones", "skull n bones"],
					"tier": "uncommon",
					"fact": "A Yale secret society. Both major 2004 presidential candidates, George W. Bush and John Kerry, were members.",
					"source": "https://en.wikipedia.org/wiki/Skull_and_Bones"
				},
				{
					"text": "Bilderberg",
					"aliases": ["bilderberg group", "bilderberg meeting"],
					"tier": "uncommon",
					"fact": "A private yearly conference of politicians, executives and royals, held since 1954.",
					"source": "https://en.wikipedia.org/wiki/Bilderberg_meeting"
				},
				{
					"text": "Knights Templar",
					"aliases": ["templars", "the templars"],
					"tier": "uncommon",
					"fact": "A medieval military order that grew rich and powerful before it was dissolved in 1312.",
					"source": "https://en.wikipedia.org/wiki/Knights_Templar"
				},
				{
					"text": "Opus Dei",
					"aliases": ["opus dei"],
					"tier": "uncommon",
					"fact": "Founded in Spain in 1928, this conservative Catholic institution drew worldwide pop-culture curiosity after appearing in The Da Vinci Code.",
					"source": "https://en.wikipedia.org/wiki/Opus_Dei"
				},
				{
					"text": "Soho House",
					"aliases": ["soho house club"],
					"tier": "uncommon",
					"fact": "Founded in London in 1995, this global private members' club strictly curates creatives and bans photography inside its lounges.",
					"source": "https://en.wikipedia.org/wiki/Soho_House"
				},
				{
					"text": "Triads",
					"aliases": ["chinese triads", "tiandihui"],
					"tier": "uncommon",
					"fact": "Transnational Chinese underground societies descended from 18th-century mutual-aid and anti-Qing secret brotherhoods.",
					"source": "https://en.wikipedia.org/wiki/Triad_(organized_crime)"
				},
				{
					"text": "Shriners",
					"aliases": ["shriners international"],
					"tier": "uncommon",
					"fact": "Founded in 1872 as a fun-loving offshoot of Freemasonry, its red-fez members now run a renowned network of children's hospitals.",
					"source": "https://en.wikipedia.org/wiki/Shriners"
				},
				{
					"text": "Odd Fellows",
					"aliases": ["independent order of odd fellows", "ioof"],
					"tier": "uncommon",
					"fact": "An 18th-century fraternal secret society whose three-link chain emblem stands for friendship, love, and truth.",
					"source": "https://en.wikipedia.org/wiki/Independent_Order_of_Odd_Fellows"
				},
				{
					"text": "Elks Lodge",
					"aliases": ["benevolent and protective order of elks", "elks"],
					"tier": "uncommon",
					"fact": "Started by New York theater performers in 1868 as the Jolly Corks, it grew into one of America's largest fraternal orders.",
					"source": "https://en.wikipedia.org/wiki/Benevolent_and_Protective_Order_of_Elks"
				},
				{
					"text": "Bohemian Grove",
					"aliases": ["bohemian club"],
					"tier": "rare",
					"fact": "The Bohemian Club's private summer camp in the California redwoods, whose members have included US presidents.",
					"source": "https://en.wikipedia.org/wiki/Bohemian_Grove"
				},
				{
					"text": "Trilateral Commission",
					"aliases": ["trilateral"],
					"tier": "rare",
					"fact": "A private group founded in 1973 by David Rockefeller to bring together North American, European and Japanese elites.",
					"source": "https://en.wikipedia.org/wiki/Trilateral_Commission"
				},
				{
					"text": "Council on Foreign Relations",
					"aliases": ["cfr"],
					"tier": "rare",
					"fact": "Not secret: an influential foreign-policy think tank that publishes the journal Foreign Affairs.",
					"source": "https://en.wikipedia.org/wiki/Council_on_Foreign_Relations"
				},
				{
					"text": "Rosicrucians",
					"aliases": ["rosicrucian", "rosicrucianism"],
					"tier": "rare",
					"fact": "A mystical movement that began with anonymous manifestos published in the early 1600s.",
					"source": "https://en.wikipedia.org/wiki/Rosicrucianism"
				},
				{
					"text": "Hermetic Order of the Golden Dawn",
					"aliases": ["golden dawn"],
					"tier": "rare",
					"fact": "A late-1800s British occult society whose members included poet W. B. Yeats and magician Aleister Crowley.",
					"source": "https://en.wikipedia.org/wiki/Hermetic_Order_of_the_Golden_Dawn"
				},
				{
					"text": "Sons of Liberty",
					"aliases": ["the sons of liberty"],
					"tier": "rare",
					"fact": "An underground network of American colonists—including Samuel Adams and Paul Revere—who organized the 1773 Boston Tea Party.",
					"source": "https://en.wikipedia.org/wiki/Sons_of_Liberty"
				},
				{
					"text": "Knights of the Golden Circle",
					"aliases": ["golden circle"],
					"tier": "rare",
					"fact": "A mid-1800s pro-slavery American secret society that plotted to annex parts of Mexico and the Caribbean.",
					"source": "https://en.wikipedia.org/wiki/Knights_of_the_Golden_Circle"
				},
				{
					"text": "Order of Assassins",
					"aliases": ["hashashin", "assassins"],
					"tier": "rare",
					"fact": "A medieval Nizari Ismaili sect based in mountain fortresses like Alamut that gave the English language the word assassin.",
					"source": "https://en.wikipedia.org/wiki/Order_of_Assassins"
				},
				{
					"text": "Chatham House",
					"aliases": ["royal institute of international affairs"],
					"tier": "rare",
					"fact": "London's foreign-policy institute created the famous Chatham House Rule, letting speakers share ideas publicly without being named.",
					"source": "https://en.wikipedia.org/wiki/Chatham_House"
				},
				{
					"text": "Hellfire Club",
					"aliases": ["hell fire club"],
					"tier": "deep",
					"fact": "Eighteenth-century clubs of British aristocrats. One group met in caves at West Wycombe.",
					"source": "https://en.wikipedia.org/wiki/Hellfire_Club"
				},
				{
					"text": "Scroll and Key",
					"aliases": ["scroll & key"],
					"tier": "deep",
					"fact": "Yale's second-oldest senior secret society, after Skull and Bones.",
					"source": "https://en.wikipedia.org/wiki/Scroll_and_Key"
				},
				{
					"text": "Wolf's Head",
					"aliases": ["wolfs head"],
					"tier": "deep",
					"fact": "Founded in 1883, it is the third of Yale's historic Big Three landed senior secret societies.",
					"source": "https://en.wikipedia.org/wiki/Wolf%27s_Head_(secret_society)"
				},
				{
					"text": "Propaganda Due",
					"aliases": ["p2", "p2 lodge"],
					"tier": "deep",
					"fact": "An illegal Italian Masonic lodge exposed in 1981 whose secret roster included cabinet ministers, generals, and future prime minister Silvio Berlusconi.",
					"source": "https://en.wikipedia.org/wiki/Propaganda_Due"
				},
				{
					"text": "Carbonari",
					"aliases": ["charcoal burners"],
					"tier": "deep",
					"fact": "An informal network of 19th-century Italian secret revolutionary societies that helped ignite the movement for Italian unification.",
					"source": "https://en.wikipedia.org/wiki/Carbonari"
				},
				{
					"text": "Cambridge Apostles",
					"aliases": ["the apostles"],
					"tier": "deep",
					"fact": "An elite secret intellectual society founded at Cambridge University in 1820 whose alumni included Bertrand Russell, John Maynard Keynes, and spies.",
					"source": "https://en.wikipedia.org/wiki/Cambridge_Apostles"
				},
				{
					"text": "Black Hand",
					"aliases": ["unification or death"],
					"tier": "deep",
					"fact": "A secret Serbian military society formed in 1911 that supplied weapons to the conspirators who assassinated Archduke Franz Ferdinand.",
					"source": "https://en.wikipedia.org/wiki/Black_Hand_(Serbia)"
				}
			]
		},
		{
			"id": "common-myths",
			"prompt": "Name a \"fact\" lots of people believe that's actually a myth",
			"category": "Myth or Real",
			"answers": [
				{
					"text": "We only use 10% of our brains",
					"aliases": ["10 percent of our brains", "ten percent of brain"],
					"keywords": [["10", "brain"], ["ten", "brain"]],
					"tier": "common",
					"fact": "Myth. Brain scans show we use virtually all of our brain.",
					"source": "https://en.wikipedia.org/wiki/List_of_common_misconceptions"
				},
				{
					"text": "Napoleon was short",
					"aliases": ["napoleon height"],
					"keywords": [["napoleon"]],
					"tier": "common",
					"fact": "Myth. He was about average height for his time. The confusion comes from French vs English units, plus British propaganda.",
					"source": "https://en.wikipedia.org/wiki/List_of_common_misconceptions"
				},
				{
					"text": "The Great Wall is visible from space",
					"aliases": ["great wall from space"],
					"keywords": [["great wall"]],
					"tier": "common",
					"fact": "Myth. Astronauts say it's not visible to the naked eye from orbit.",
					"source": "https://en.wikipedia.org/wiki/List_of_common_misconceptions"
				},
				{
					"text": "Swallowed gum stays in your stomach for 7 years",
					"aliases": ["gum takes 7 years", "gum stays in stomach"],
					"keywords": [["gum", "7"], ["gum", "stomach"]],
					"tier": "common",
					"fact": "Myth. Your body cannot break down gum base, so it passes right through your digestive tract in a few days.",
					"source": "https://en.wikipedia.org/wiki/List_of_common_misconceptions"
				},
				{
					"text": "Shaving makes hair grow back thicker",
					"aliases": ["shaving thicker hair"],
					"keywords": [["shav", "thick"], ["shav", "darker"]],
					"tier": "common",
					"fact": "Myth. Razors only blunt the hair's tip so stubble feels coarser as it grows back; the follicle itself is unchanged.",
					"source": "https://en.wikipedia.org/wiki/List_of_common_misconceptions"
				},
				{
					"text": "You swallow 8 spiders a year in your sleep",
					"aliases": ["eating spiders in sleep", "swallow spiders"],
					"keywords": [["spider", "sleep"], ["swallow", "spider"]],
					"tier": "common",
					"fact": "Myth. Sleeping humans breathe, snore, and vibrate—the exact signals spiders avoid.",
					"source": "https://en.wikipedia.org/wiki/List_of_common_misconceptions"
				},
				{
					"text": "Carrots give you night vision",
					"aliases": ["carrots improve eyesight"],
					"keywords": [["carrot"]],
					"tier": "common",
					"fact": "Myth. Britain pushed carrot propaganda in WWII to hide the real reason RAF pilots spotted bombers in the dark: airborne radar.",
					"source": "https://en.wikipedia.org/wiki/List_of_common_misconceptions"
				},
				{
					"text": "Einstein failed math",
					"aliases": ["einstein failed school"],
					"keywords": [["einstein"]],
					"tier": "uncommon",
					"fact": "Myth. He was excellent at math from a young age and mastered calculus by 15.",
					"source": "https://en.wikipedia.org/wiki/List_of_common_misconceptions"
				},
				{
					"text": "Vikings wore horned helmets",
					"aliases": ["viking horned helmets"],
					"keywords": [["viking"]],
					"tier": "uncommon",
					"fact": "Myth. The look mostly comes from 1800s costume designs, including Wagner's operas.",
					"source": "https://en.wikipedia.org/wiki/List_of_common_misconceptions"
				},
				{
					"text": "Goldfish have a 3-second memory",
					"aliases": ["goldfish memory"],
					"keywords": [["goldfish"]],
					"tier": "uncommon",
					"fact": "Myth. Studies show goldfish can remember things for months.",
					"source": "https://en.wikipedia.org/wiki/List_of_common_misconceptions"
				},
				{
					"text": "Bulls hate the color red",
					"aliases": ["bulls hate red"],
					"keywords": [["bull", "red"]],
					"tier": "uncommon",
					"fact": "Myth. Bulls are red-green colorblind and react to the cape's movement, not its color.",
					"source": "https://en.wikipedia.org/wiki/List_of_common_misconceptions"
				},
				{
					"text": "Lightning never strikes the same place twice",
					"aliases": ["lightning twice"],
					"keywords": [["lightning"]],
					"tier": "uncommon",
					"fact": "Myth. The Empire State Building gets hit around 20 times a year.",
					"source": "https://en.wikipedia.org/wiki/List_of_common_misconceptions"
				},
				{
					"text": "Bats are blind",
					"aliases": ["blind as a bat"],
					"keywords": [["bat", "blind"], ["bats", "blind"]],
					"tier": "uncommon",
					"fact": "Myth. All bat species can see, and many fruit bats rely primarily on keen vision rather than echolocation.",
					"source": "https://en.wikipedia.org/wiki/List_of_common_misconceptions"
				},
				{
					"text": "Ostriches bury their heads in the sand",
					"aliases": ["ostrich head in sand"],
					"keywords": [["ostrich"]],
					"tier": "uncommon",
					"fact": "Myth. Ostriches lay flat on the ground to hide from predators, and lower their heads into shallow nests to turn their eggs.",
					"source": "https://en.wikipedia.org/wiki/List_of_common_misconceptions"
				},
				{
					"text": "You have to wait 30 minutes after eating to swim",
					"aliases": ["wait to swim after eating", "swimming cramps"],
					"keywords": [["swim", "eat"], ["swim", "30"]],
					"tier": "uncommon",
					"fact": "Myth. There is no medical evidence that swimming right after a normal meal causes drowning cramps.",
					"source": "https://en.wikipedia.org/wiki/List_of_common_misconceptions"
				},
				{
					"text": "Dogs only see in black and white",
					"aliases": ["dogs are colorblind"],
					"keywords": [["dog", "black"], ["dog", "color"]],
					"tier": "uncommon",
					"fact": "Myth. Dogs have dichromatic vision and can clearly distinguish shades of blue and yellow.",
					"source": "https://en.wikipedia.org/wiki/List_of_common_misconceptions"
				},
				{
					"text": "Sugar makes kids hyper",
					"aliases": ["sugar rush"],
					"keywords": [["sugar"]],
					"tier": "rare",
					"fact": "Myth. Controlled double-blind studies haven't found that sugar causes hyperactivity.",
					"source": "https://en.wikipedia.org/wiki/List_of_common_misconceptions"
				},
				{
					"text": "Cracking your knuckles causes arthritis",
					"aliases": ["knuckle cracking"],
					"keywords": [["knuckle"]],
					"tier": "rare",
					"fact": "Myth. One doctor cracked the knuckles of only one hand for 60 years and found no difference.",
					"source": "https://en.wikipedia.org/wiki/List_of_common_misconceptions"
				},
				{
					"text": "George Washington had wooden teeth",
					"aliases": ["washington wooden teeth"],
					"keywords": [["washington", "teeth"], ["wooden teeth"]],
					"tier": "rare",
					"fact": "Myth. His dentures were made of ivory, metal and real teeth, and records show some teeth were bought from enslaved people.",
					"source": "https://en.wikipedia.org/wiki/List_of_common_misconceptions"
				},
				{
					"text": "Columbus proved the Earth was round",
					"aliases": ["flat earth columbus"],
					"keywords": [["columbus"]],
					"tier": "rare",
					"fact": "Myth. Educated people had known the Earth was round since ancient Greece.",
					"source": "https://en.wikipedia.org/wiki/List_of_common_misconceptions"
				},
				{
					"text": "Deoxygenated blood is blue",
					"aliases": ["blue blood"],
					"keywords": [["blood", "blue"]],
					"tier": "rare",
					"fact": "Myth. Human blood is always red; veins look blue because of how skin scatters light.",
					"source": "https://en.wikipedia.org/wiki/List_of_common_misconceptions"
				},
				{
					"text": "Chameleons change color mainly for camouflage",
					"aliases": ["chameleon camouflage"],
					"keywords": [["chameleon"]],
					"tier": "rare",
					"fact": "Myth. Most chameleons shift colors primarily to regulate body temperature and signal mood or territory to other chameleons.",
					"source": "https://en.wikipedia.org/wiki/List_of_common_misconceptions"
				},
				{
					"text": "Humans only have five senses",
					"aliases": ["five senses", "5 senses"],
					"keywords": [["five", "sense"], ["5", "sense"]],
					"tier": "rare",
					"fact": "Myth. Neuroscientists also count balance, temperature, pain, and proprioception—knowing where your limbs are with your eyes closed.",
					"source": "https://en.wikipedia.org/wiki/List_of_common_misconceptions"
				},
				{
					"text": "Mother birds abandon chicks if you touch them",
					"aliases": ["touching baby birds"],
					"keywords": [["bird", "touch"], ["bird", "smell"]],
					"tier": "rare",
					"fact": "Myth. Most songbirds have a weak sense of smell and will not abandon a nestling simply because a human put it back.",
					"source": "https://en.wikipedia.org/wiki/List_of_common_misconceptions"
				},
				{
					"text": "A penny dropped from the Empire State Building can kill you",
					"aliases": ["penny empire state building"],
					"keywords": [["penny", "empire"], ["penny", "building"]],
					"tier": "rare",
					"fact": "Myth. Air resistance limits a tumbling penny's terminal velocity to about 25 to 50 mph—enough to sting, not kill.",
					"source": "https://en.wikipedia.org/wiki/List_of_common_misconceptions"
				},
				{
					"text": "Marie Antoinette said 'Let them eat cake'",
					"aliases": ["let them eat cake"],
					"keywords": [["antoinette"], ["eat cake"]],
					"tier": "deep",
					"fact": "Myth. The line appears in Rousseau's writing from when she was still a child in Austria.",
					"source": "https://en.wikipedia.org/wiki/List_of_common_misconceptions"
				},
				{
					"text": "The tongue has separate taste zones",
					"aliases": ["tongue map", "taste map"],
					"keywords": [["tongue", "map"], ["taste", "zone"]],
					"tier": "deep",
					"fact": "Myth. A 1942 mistranslation of a German paper created the textbook tongue map; all taste buds detect sweet, salty, sour, bitter, and umami.",
					"source": "https://en.wikipedia.org/wiki/Tongue_map"
				},
				{
					"text": "Lemmings jump off cliffs in mass suicides",
					"aliases": ["lemming suicide"],
					"keywords": [["lemming"]],
					"tier": "deep",
					"fact": "Myth. Filmmakers staged the famous cliff plunge in Disney's 1958 documentary White Wilderness by herding imported lemmings.",
					"source": "https://en.wikipedia.org/wiki/Lemming"
				},
				{
					"text": "Salieri poisoned Mozart",
					"aliases": ["salieri mozart"],
					"keywords": [["salieri"]],
					"tier": "deep",
					"fact": "Myth. Antonio Salieri and Mozart were professional rivals, not murderers; Salieri even tutored Mozart's son after Mozart died.",
					"source": "https://en.wikipedia.org/wiki/Antonio_Salieri"
				},
				{
					"text": "Glass is a slow-flowing liquid",
					"aliases": ["glass is liquid"],
					"keywords": [["glass", "liquid"], ["glass", "flow"]],
					"tier": "deep",
					"fact": "Myth. Medieval cathedral windows are thicker at the bottom because of how glassblowers spun panes, not because glass dripped downward.",
					"source": "https://en.wikipedia.org/wiki/Glass"
				},
				{
					"text": "Witches were burned at the stake in Salem",
					"aliases": ["salem witch burnings"],
					"keywords": [["salem", "burn"]],
					"tier": "deep",
					"fact": "Myth. None of the accused in the 1692 Salem witch trials were burned; nineteen were hanged and Giles Corey was pressed to death.",
					"source": "https://en.wikipedia.org/wiki/Salem_witch_trials"
				},
				{
					"text": "Nero fiddled while Rome burned",
					"aliases": ["nero fiddled"],
					"keywords": [["nero", "fiddle"]],
					"tier": "deep",
					"fact": "Myth. Violins hadn't been invented in 64 CE, and historical accounts place Emperor Nero 35 miles away in Antium when the fire broke out.",
					"source": "https://en.wikipedia.org/wiki/Great_Fire_of_Rome"
				}
			]
		},
		{
			"id": "died-broke",
			"prompt": "Name a famous person who died broke",
			"category": "What Really Happened",
			"answers": [
				{
					"text": "Nikola Tesla",
					"aliases": ["tesla"],
					"tier": "common",
					"fact": "He died in debt in a New York hotel room in 1943. Days later, the government seized his papers.",
					"source": "https://en.wikipedia.org/wiki/Nikola_Tesla"
				},
				{
					"text": "Vincent van Gogh",
					"aliases": ["van gogh", "vincent"],
					"tier": "common",
					"fact": "He sold very few paintings in his lifetime and relied on his brother for money.",
					"source": "https://en.wikipedia.org/wiki/Vincent_van_Gogh"
				},
				{
					"text": "Judy Garland",
					"aliases": ["garland"],
					"tier": "common",
					"fact": "Despite starring in The Wizard of Oz, tax troubles and studio contracts left her deeply in debt when she died in 1969.",
					"source": "https://en.wikipedia.org/wiki/Judy_Garland"
				},
				{
					"text": "Bela Lugosi",
					"aliases": ["lugosi"],
					"tier": "common",
					"fact": "The original film Dracula was typecast after his 1931 peak and died broke in 1956, buried in one of his Dracula capes.",
					"source": "https://en.wikipedia.org/wiki/Bela_Lugosi"
				},
				{
					"text": "Sammy Davis Jr.",
					"aliases": ["sammy davis"],
					"tier": "common",
					"fact": "The Rat Pack legend earned tens of millions onstage but owed the IRS over $5 million when he died in 1990.",
					"source": "https://en.wikipedia.org/wiki/Sammy_Davis_Jr."
				},
				{
					"text": "Mark Twain",
					"aliases": ["samuel clemens", "twain"],
					"tier": "common",
					"fact": "Although he cleared his earlier bankruptcy by lecturing worldwide, poor tech investments wiped out much of his fortune repeatedly.",
					"source": "https://en.wikipedia.org/wiki/Mark_Twain"
				},
				{
					"text": "James Brown",
					"aliases": ["godfather of soul"],
					"tier": "common",
					"fact": "Legal battles and heavy tax debts overshadowed the Godfather of Soul's finances in his final years before his 2006 death.",
					"source": "https://en.wikipedia.org/wiki/James_Brown"
				},
				{
					"text": "Edgar Allan Poe",
					"aliases": ["poe", "edgar poe"],
					"tier": "uncommon",
					"fact": "He died poor in Baltimore in 1849, and the circumstances of his death are still a mystery.",
					"source": "https://en.wikipedia.org/wiki/Edgar_Allan_Poe"
				},
				{
					"text": "Mozart",
					"aliases": ["wolfgang amadeus mozart", "wolfgang mozart"],
					"tier": "uncommon",
					"fact": "He died in debt at 35. His pauper's grave was a common grave, standard practice in Vienna at the time.",
					"source": "https://en.wikipedia.org/wiki/Wolfgang_Amadeus_Mozart"
				},
				{
					"text": "F. Scott Fitzgerald",
					"aliases": ["fitzgerald", "scott fitzgerald"],
					"tier": "uncommon",
					"fact": "The Great Gatsby sold modestly during his lifetime, and he died in debt in 1940 while writing Hollywood screenplays.",
					"source": "https://en.wikipedia.org/wiki/F._Scott_Fitzgerald"
				},
				{
					"text": "Herman Melville",
					"aliases": ["melville"],
					"tier": "uncommon",
					"fact": "Moby-Dick was a commercial flop, and Melville spent 19 years working as a New York customs inspector before dying nearly forgotten.",
					"source": "https://en.wikipedia.org/wiki/Herman_Melville"
				},
				{
					"text": "Billie Holiday",
					"aliases": ["holiday", "lady day"],
					"tier": "uncommon",
					"fact": "One of jazz's greatest voices died in 1959 with 70 cents in the bank and $750 taped to her leg from a magazine advance.",
					"source": "https://en.wikipedia.org/wiki/Billie_Holiday"
				},
				{
					"text": "Veronica Lake",
					"aliases": ["lake"],
					"tier": "uncommon",
					"fact": "The 1940s noir icon lost her fortune to the IRS and was found working as a cocktail waitress in a Brooklyn hotel in 1962.",
					"source": "https://en.wikipedia.org/wiki/Veronica_Lake"
				},
				{
					"text": "H. P. Lovecraft",
					"aliases": ["lovecraft"],
					"tier": "uncommon",
					"fact": "The cosmic horror pioneer never published a hardcover book in his life and died in poverty in Providence in 1937.",
					"source": "https://en.wikipedia.org/wiki/H._P._Lovecraft"
				},
				{
					"text": "Charles Goodyear",
					"aliases": ["goodyear"],
					"tier": "uncommon",
					"fact": "Despite inventing vulcanized rubber, endless patent lawsuits left him $200,000 in debt when he died in 1860.",
					"source": "https://en.wikipedia.org/wiki/Charles_Goodyear"
				},
				{
					"text": "Mickey Rooney",
					"aliases": ["rooney"],
					"tier": "uncommon",
					"fact": "Once Hollywood's top box-office star, he left an estate valued at just $18,000 when he died in 2014 at age 93.",
					"source": "https://en.wikipedia.org/wiki/Mickey_Rooney"
				},
				{
					"text": "Oscar Wilde",
					"aliases": ["wilde"],
					"tier": "rare",
					"fact": "After prison, he died nearly penniless in a Paris hotel in 1900.",
					"source": "https://en.wikipedia.org/wiki/Oscar_Wilde"
				},
				{
					"text": "Rembrandt",
					"aliases": ["rembrandt van rijn"],
					"tier": "rare",
					"fact": "He went insolvent in 1656, and his house and art collection were auctioned off.",
					"source": "https://en.wikipedia.org/wiki/Rembrandt"
				},
				{
					"text": "Ulysses S. Grant",
					"aliases": ["grant", "ulysses grant"],
					"tier": "rare",
					"fact": "A business partner's fraud ruined him in 1884. He wrote his memoirs while dying to support his family.",
					"source": "https://en.wikipedia.org/wiki/Ulysses_S._Grant"
				},
				{
					"text": "Thomas Jefferson",
					"aliases": ["jefferson"],
					"tier": "rare",
					"fact": "He died deeply in debt in 1826. Monticello and the people he enslaved were sold to pay it.",
					"source": "https://en.wikipedia.org/wiki/Thomas_Jefferson"
				},
				{
					"text": "Johannes Vermeer",
					"aliases": ["vermeer"],
					"tier": "rare",
					"fact": "The Dutch master behind Girl with a Pearl Earring died in 1675 leaving his widow to trade paintings to settle debts with the local baker.",
					"source": "https://en.wikipedia.org/wiki/Johannes_Vermeer"
				},
				{
					"text": "Scott Joplin",
					"aliases": ["joplin"],
					"tier": "rare",
					"fact": "The King of Ragtime died penniless in a New York hospital in 1917 and was buried in an unmarked grave for 57 years.",
					"source": "https://en.wikipedia.org/wiki/Scott_Joplin"
				},
				{
					"text": "Zora Neale Hurston",
					"aliases": ["hurston"],
					"tier": "rare",
					"fact": "The Harlem Renaissance author worked as a maid in Florida late in life and was buried in an unmarked grave in 1960.",
					"source": "https://en.wikipedia.org/wiki/Zora_Neale_Hurston"
				},
				{
					"text": "Miguel de Cervantes",
					"aliases": ["cervantes"],
					"tier": "rare",
					"fact": "Even though Don Quixote was a sensation across Europe, weak copyright laws meant Cervantes died impoverished in Madrid in 1616.",
					"source": "https://en.wikipedia.org/wiki/Miguel_de_Cervantes"
				},
				{
					"text": "James Monroe",
					"aliases": ["monroe"],
					"tier": "rare",
					"fact": "The fifth US president sold off his Virginia estates to pay public-service debts and lived with his daughter in New York until dying in 1831.",
					"source": "https://en.wikipedia.org/wiki/James_Monroe"
				},
				{
					"text": "Joe Louis",
					"aliases": ["louis"],
					"tier": "deep",
					"fact": "The boxing champion owed the IRS more than $1 million in back taxes.",
					"source": "https://en.wikipedia.org/wiki/Joe_Louis"
				},
				{
					"text": "Stephen Foster",
					"aliases": ["foster"],
					"tier": "deep",
					"fact": "America's first great songwriter died in 1864 with only a few cents in his pocket.",
					"source": "https://en.wikipedia.org/wiki/Stephen_Foster"
				},
				{
					"text": "Mathew Brady",
					"aliases": ["matthew brady", "brady"],
					"tier": "deep",
					"fact": "The famous Civil War photographer died broke in 1896.",
					"source": "https://en.wikipedia.org/wiki/Mathew_Brady"
				},
				{
					"text": "Robert Morris",
					"aliases": ["morris"],
					"tier": "deep",
					"fact": "Once the richest man in America and financier of the Revolution, failed land speculation put him in debtors' prison before he died broke.",
					"source": "https://en.wikipedia.org/wiki/Robert_Morris_(financier)"
				},
				{
					"text": "Franz Schubert",
					"aliases": ["schubert"],
					"tier": "deep",
					"fact": "The prolific composer died at 31 in 1828 owning little more than a few clothes, a mattress, and stacks of unpublished manuscripts.",
					"source": "https://en.wikipedia.org/wiki/Franz_Schubert"
				},
				{
					"text": "Beau Brummell",
					"aliases": ["brummell"],
					"tier": "deep",
					"fact": "Regency England's ultimate fashion trendsetter fled London over gambling debts and died penniless in a French asylum in 1840.",
					"source": "https://en.wikipedia.org/wiki/Beau_Brummell"
				},
				{
					"text": "Antonio Vivaldi",
					"aliases": ["vivaldi"],
					"tier": "deep",
					"fact": "Despite composing The Four Seasons, shifting musical tastes left Vivaldi broke in Vienna, where he received a basic pauper's burial in 1741.",
					"source": "https://en.wikipedia.org/wiki/Antonio_Vivaldi"
				}
			]
		},
		{
			"id": "famous-heists",
			"prompt": "Name a famous heist or robbery",
			"category": "True Crime",
			"answers": [
				{
					"text": "Isabella Stewart Gardner Museum theft",
					"aliases": [
						"gardner museum heist",
						"gardner heist",
						"boston art heist"
					],
					"keywords": [["gardner"]],
					"tier": "common",
					"fact": "In 1990, two thieves dressed as Boston police officers stole 13 artworks worth $500 million; the empty frames still hang on the museum walls.",
					"source": "https://en.wikipedia.org/wiki/Isabella_Stewart_Gardner_Museum_theft"
				},
				{
					"text": "Mona Lisa theft",
					"aliases": [
						"mona lisa heist",
						"louvre mona lisa",
						"vincenzo peruggia"
					],
					"keywords": [["mona lisa"]],
					"tier": "common",
					"fact": "In 1911, museum handyman Vincenzo Peruggia walked out of the Louvre with the Mona Lisa under his smock, making the painting globally famous.",
					"source": "https://en.wikipedia.org/wiki/Mona_Lisa"
				},
				{
					"text": "D. B. Cooper hijacking",
					"aliases": [
						"db cooper",
						"d b cooper",
						"dan cooper"
					],
					"keywords": [["cooper"]],
					"tier": "common",
					"fact": "In 1971, a polite man in a suit extorted $200,000 on a Northwest Orient flight and parachuted into the Pacific Northwest night.",
					"source": "https://en.wikipedia.org/wiki/D._B._Cooper"
				},
				{
					"text": "Great Train Robbery",
					"aliases": ["1963 train robbery", "glasgow train robbery"],
					"keywords": [["great train robbery"]],
					"tier": "common",
					"fact": "In August 1963, a 15-man gang stopped a Royal Mail train in England and escaped with £2.6 million in used banknotes.",
					"source": "https://en.wikipedia.org/wiki/Great_Train_Robbery_(1963)"
				},
				{
					"text": "Lufthansa heist",
					"aliases": ["lufthansa", "jfk heist"],
					"keywords": [["lufthansa"]],
					"tier": "common",
					"fact": "In December 1978, mob associates stole nearly $6 million in cash and jewels from JFK Airport's cargo terminal, inspiring Goodfellas.",
					"source": "https://en.wikipedia.org/wiki/Lufthansa_heist"
				},
				{
					"text": "Brink's robbery",
					"aliases": ["great brinks robbery", "brinks"],
					"keywords": [["brink"]],
					"tier": "common",
					"fact": "In 1950, masked robbers wearing Halloween masks stole $2.7 million from Brink's Boston headquarters, staying ahead of the FBI for six years.",
					"source": "https://en.wikipedia.org/wiki/Great_Brink%27s_Robbery"
				},
				{
					"text": "Antwerp diamond heist",
					"aliases": ["antwerp heist", "diamond heist"],
					"keywords": [["antwerp"]],
					"tier": "common",
					"fact": "In 2003, thieves bypassed ten layers of security—including radar and seismic sensors—to clear $100 million from an underground Belgian vault.",
					"source": "https://en.wikipedia.org/wiki/Antwerp_diamond_heist"
				},
				{
					"text": "Hatton Garden burglary",
					"aliases": ["hatton garden", "hatton garden heist"],
					"keywords": [["hatton garden"]],
					"tier": "uncommon",
					"fact": "In 2015, a crew of elderly career thieves mostly in their 60s and 70s drilled through a thick concrete wall into a London vault.",
					"source": "https://en.wikipedia.org/wiki/Hatton_Garden_safe_deposit_burglary"
				},
				{
					"text": "Banco Central burglary",
					"aliases": ["fortaleza bank heist", "banco central"],
					"keywords": [["banco central"], ["fortaleza"]],
					"tier": "uncommon",
					"fact": "In 2005, thieves rented a house in Fortaleza, Brazil, posed as landscapers, and dug a 256-foot tunnel into a central bank vault.",
					"source": "https://en.wikipedia.org/wiki/Banco_Central_burglary_at_Fortaleza"
				},
				{
					"text": "Great Canadian Maple Syrup Heist",
					"aliases": ["maple syrup heist"],
					"keywords": [["maple syrup"]],
					"tier": "uncommon",
					"fact": "Between 2011 and 2012, thieves siphoned nearly 3,000 tons of maple syrup worth C$18.7 million from Quebec's strategic reserve, refilling barrels with water.",
					"source": "https://en.wikipedia.org/wiki/Great_Canadian_Maple_Syrup_Heist"
				},
				{
					"text": "The Scream theft",
					"aliases": ["scream theft", "munch museum heist"],
					"keywords": [["scream"]],
					"tier": "uncommon",
					"fact": "Edvard Munch's The Scream was stolen twice—in 1994 on the opening day of the Lillehammer Olympics, and again at gunpoint in 2004.",
					"source": "https://en.wikipedia.org/wiki/The_Scream"
				},
				{
					"text": "Dresden Green Vault burglary",
					"aliases": ["green vault heist", "dresden heist"],
					"keywords": [["green vault"], ["dresden"]],
					"tier": "uncommon",
					"fact": "In 2019, thieves cut power to a Dresden museum and smashed display cases to steal 18th-century royal diamond jewelry worth over €113 million.",
					"source": "https://en.wikipedia.org/wiki/Dresden_Green_Vault_burglary"
				},
				{
					"text": "Brink's-Mat robbery",
					"aliases": ["brinks mat", "brinks-mat"],
					"keywords": [["brinks mat"], ["brink's mat"]],
					"tier": "uncommon",
					"fact": "In 1983, robbers broke into a Heathrow Airport warehouse expecting cash and stumbled upon three tons of solid gold bullion.",
					"source": "https://en.wikipedia.org/wiki/Brink%27s-Mat_robbery"
				},
				{
					"text": "Securitas depot robbery",
					"aliases": ["securitas heist", "tonbridge heist"],
					"keywords": [["securitas"]],
					"tier": "uncommon",
					"fact": "In 2006, Britain's largest cash robbery netted £53 million from a Kent cash depot, weighing so much the thieves left £154 million behind.",
					"source": "https://en.wikipedia.org/wiki/Securitas_depot_robbery"
				},
				{
					"text": "United California Bank burglary",
					"aliases": ["laguna niguel heist", "united california bank"],
					"keywords": [["united california"]],
					"tier": "uncommon",
					"fact": "In 1972, Ohio thieves dynamited a California bank roof for $30 million, only to be caught because they left dishwasher fingerprints behind.",
					"source": "https://en.wikipedia.org/wiki/United_California_Bank_burglary"
				},
				{
					"text": "Central Bank of Iraq robbery",
					"aliases": ["baghdad bank heist", "iraq bank robbery"],
					"keywords": [["iraq", "bank"]],
					"tier": "uncommon",
					"fact": "Hours before the 2003 US bombing of Baghdad, Qusay Hussein arrived with a handwritten note and loaded nearly $1 billion onto three tractor-trailers.",
					"source": "https://en.wikipedia.org/wiki/Central_Bank_of_Iraq"
				},
				{
					"text": "Bangladesh Bank heist",
					"aliases": ["bangladesh cyber heist", "swift heist"],
					"keywords": [["bangladesh", "bank"]],
					"tier": "rare",
					"fact": "In 2016, hackers stole $81 million via the SWIFT network and nearly took $1 billion before a typo—spelling foundation as fandation—froze transfers.",
					"source": "https://en.wikipedia.org/wiki/Bangladesh_Bank_robbery"
				},
				{
					"text": "Millennium Dome raid",
					"aliases": ["millennium dome heist", "de beers diamond raid"],
					"keywords": [["millennium dome"]],
					"tier": "rare",
					"fact": "In 2000, robbers crashed a bulldozer into London's Millennium Dome for a £200 million diamond, unaware 200 armed police were hiding in disguise.",
					"source": "https://en.wikipedia.org/wiki/Millennium_Dome_raid"
				},
				{
					"text": "Dunbar Armored robbery",
					"aliases": ["dunbar robbery", "dunbar heist"],
					"keywords": [["dunbar"]],
					"tier": "rare",
					"fact": "In 1997, an insider safety inspector and five childhood friends stole $18.9 million from a Los Angeles armored-car vault, the largest US cash heist.",
					"source": "https://en.wikipedia.org/wiki/Dunbar_Armored_robbery"
				},
				{
					"text": "Baker Street robbery",
					"aliases": ["lloyds bank robbery", "walkie talkie robbery"],
					"keywords": [["baker street"]],
					"tier": "rare",
					"fact": "In 1971, a ham radio operator overheard robbers tunneling into a London bank vault, but police initially struggled to find which bank.",
					"source": "https://en.wikipedia.org/wiki/Baker_Street_robbery"
				},
				{
					"text": "300 million yen robbery",
					"aliases": ["300 million yen", "tokyo heist"],
					"keywords": [["300 million yen"]],
					"tier": "rare",
					"fact": "In 1968, a lone man posing as a Tokyo motorcycle policeman convinced bank guards their car had a bomb and drove off with bonus cash.",
					"source": "https://en.wikipedia.org/wiki/300_million_yen_robbery"
				},
				{
					"text": "Harry Winston heist",
					"aliases": ["paris jewelry heist", "pink panthers"],
					"keywords": [["harry winston"], ["pink panthers"]],
					"tier": "rare",
					"fact": "In 2008, thieves disguised in women's wigs walked into Harry Winston's Paris boutique and left with $108 million in watches and gems.",
					"source": "https://en.wikipedia.org/wiki/Harry_Winston"
				},
				{
					"text": "Northern Bank robbery",
					"aliases": ["belfast bank robbery", "northern bank"],
					"keywords": [["northern bank"]],
					"tier": "rare",
					"fact": "In December 2004, £26.5 million was stolen from a Belfast bank headquarters, forcing the bank to redesign and replace all its own currency notes.",
					"source": "https://en.wikipedia.org/wiki/Northern_Bank_robbery"
				},
				{
					"text": "Västberga helicopter robbery",
					"aliases": ["stockholm helicopter robbery", "vastberga"],
					"keywords": [["helicopter", "robbery"], ["vastberga"]],
					"tier": "rare",
					"fact": "In 2009, robbers landed a stolen helicopter on a Swedish cash depot's roof while scattering caltrops and fake bombs to block police choppers.",
					"source": "https://en.wikipedia.org/wiki/V%C3%A4stberga_helicopter_robbery"
				},
				{
					"text": "Schiphol Airport diamond heist",
					"aliases": ["schiphol heist", "klm diamond heist"],
					"keywords": [["schiphol"]],
					"tier": "rare",
					"fact": "In 2005, armed men wearing stolen KLM uniforms drove onto Amsterdam's tarmac and hijacked an armored truck carrying $118 million in uncut diamonds.",
					"source": "https://en.wikipedia.org/wiki/Schiphol_Airport_diamond_heist"
				},
				{
					"text": "Société Générale sewer heist",
					"aliases": ["albert spaggiari", "nice bank heist"],
					"keywords": [["spaggiari"], ["sewer", "heist"]],
					"tier": "deep",
					"fact": "In 1976, Albert Spaggiari's crew tunneled from the sewers into a Nice bank, feasted on wine inside, and wrote Without weapons, hatred, or violence.",
					"source": "https://en.wikipedia.org/wiki/Albert_Spaggiari"
				},
				{
					"text": "British Bank of the Middle East robbery",
					"aliases": ["beirut bank robbery"],
					"keywords": [["middle east", "bank"]],
					"tier": "deep",
					"fact": "During the 1976 Lebanese Civil War, thieves blasted through a church wall into a Beirut vault and hired Corsican locksmiths to crack it.",
					"source": "https://en.wikipedia.org/wiki/British_Bank_of_the_Middle_East_robbery"
				},
				{
					"text": "Crown Jewels theft by Thomas Blood",
					"aliases": ["thomas blood", "crown jewels theft"],
					"keywords": [["thomas blood"], ["crown jewels"]],
					"tier": "deep",
					"fact": "In 1671, Colonel Thomas Blood flattened St Edward's Crown with a mallet inside the Tower of London—and King Charles II pardoned him.",
					"source": "https://en.wikipedia.org/wiki/Thomas_Blood"
				},
				{
					"text": "Stephane Breitwieser art thefts",
					"aliases": ["breitwieser"],
					"keywords": [["breitwieser"]],
					"tier": "deep",
					"fact": "Between 1995 and 2001, French waiter Stéphane Breitwieser stole over 230 artworks from small European museums simply to admire them in his bedroom.",
					"source": "https://en.wikipedia.org/wiki/St%C3%A9phane_Breitwieser"
				},
				{
					"text": "Krugerrand theft in Canada",
					"aliases": ["pearson airport gold heist", "toronto gold heist"],
					"keywords": [["pearson", "gold"], ["toronto", "gold"]],
					"tier": "deep",
					"fact": "In April 2023, thieves used a forged airway bill at Toronto Pearson Airport to drive off with C$20 million in pure gold bars.",
					"source": "https://en.wikipedia.org/wiki/Toronto_Pearson_International_Airport_gold_heist"
				},
				{
					"text": "Bode Museum Big Maple Leaf theft",
					"aliases": ["big maple leaf", "bode museum"],
					"keywords": [["maple leaf", "coin"], ["bode museum"]],
					"tier": "deep",
					"fact": "In 2017, thieves wheeled a 220-pound solid gold Canadian coin out of a Berlin museum window using a ladder and a wheelbarrow.",
					"source": "https://en.wikipedia.org/wiki/Big_Maple_Leaf"
				},
				{
					"text": "Knightsbridge Security Deposit robbery",
					"aliases": ["knightsbridge robbery", "valerio viccei"],
					"keywords": [["knightsbridge"], ["viccei"]],
					"tier": "deep",
					"fact": "In 1987, Italian playboy Valerio Viccei hung a Closed sign on a London safe-deposit center and cleared out £60 million in valuables.",
					"source": "https://en.wikipedia.org/wiki/Knightsbridge_Security_Deposit_robbery"
				}
			]
		},
		{
			"id": "unsolved-mysteries",
			"prompt": "Name a famous unsolved mystery",
			"category": "Unsolved",
			"answers": [
				{
					"text": "Bermuda Triangle",
					"aliases": ["devils triangle"],
					"tier": "common",
					"fact": "A loosely defined Atlantic region linked in pop culture to vanished ships and planes, though insurers report no unusual accident rate there.",
					"source": "https://en.wikipedia.org/wiki/Bermuda_Triangle"
				},
				{
					"text": "Zodiac Killer",
					"aliases": ["zodiac"],
					"tier": "common",
					"fact": "An unidentified Northern California killer in the late 1960s who sent four coded ciphers to newspapers; two remain unbroken.",
					"source": "https://en.wikipedia.org/wiki/Zodiac_Killer"
				},
				{
					"text": "Jack the Ripper",
					"aliases": ["whitechapel murderer"],
					"tier": "common",
					"fact": "The identity of the attacker who terrorized London's Whitechapel district in 1888 has spawned over a hundred theories without proof.",
					"source": "https://en.wikipedia.org/wiki/Jack_the_Ripper"
				},
				{
					"text": "Amelia Earhart's disappearance",
					"aliases": ["amelia earhart", "earhart"],
					"tier": "common",
					"fact": "In July 1937, the aviation pioneer and navigator Fred Noonan vanished over the central Pacific during an around-the-world flight attempt.",
					"source": "https://en.wikipedia.org/wiki/Amelia_Earhart"
				},
				{
					"text": "Malaysia Airlines Flight 370",
					"aliases": ["mh370", "flight 370"],
					"tier": "common",
					"fact": "The Boeing 777 vanished from radar in March 2014 with 239 people aboard; only scattered debris has washed ashore across the Indian Ocean.",
					"source": "https://en.wikipedia.org/wiki/Malaysia_Airlines_Flight_370"
				},
				{
					"text": "Roanoke Colony",
					"aliases": ["lost colony", "croatoan"],
					"tier": "common",
					"fact": "When supply ships returned to the North Carolina settlement in 1590, over 100 English colonists were gone with only CROATOAN carved on a post.",
					"source": "https://en.wikipedia.org/wiki/Roanoke_Colony"
				},
				{
					"text": "Stonehenge",
					"aliases": ["stonehenge purpose"],
					"tier": "common",
					"fact": "Built in stages starting 5,000 years ago, archaeologists still debate the exact ceremonies and how its 25-ton stones were moved.",
					"source": "https://en.wikipedia.org/wiki/Stonehenge"
				},
				{
					"text": "Voynich manuscript",
					"aliases": ["voynich"],
					"tier": "uncommon",
					"fact": "A carbon-dated 15th-century illustrated book written in an unknown script and language that cryptographers and AI have never decoded.",
					"source": "https://en.wikipedia.org/wiki/Voynich_manuscript"
				},
				{
					"text": "Mary Celeste",
					"aliases": ["marie celeste"],
					"tier": "uncommon",
					"fact": "In 1872, the American merchant ship was found drifting intact in the Atlantic with six months of food aboard and not a single crew member.",
					"source": "https://en.wikipedia.org/wiki/Mary_Celeste"
				},
				{
					"text": "Dyatlov Pass incident",
					"aliases": ["dyatlov pass"],
					"tier": "uncommon",
					"fact": "In 1959, nine Soviet hikers cut their way out of their tent in the Ural Mountains at night and died in subzero cold; a 2021 study cited a slab avalanche.",
					"source": "https://en.wikipedia.org/wiki/Dyatlov_Pass_incident"
				},
				{
					"text": "D. B. Cooper",
					"aliases": ["db cooper", "dan cooper"],
					"tier": "uncommon",
					"fact": "The FBI closed its 45-year active investigation in 2016 without ever identifying the skyjacker who jumped from a Boeing 727 in 1971.",
					"source": "https://en.wikipedia.org/wiki/D._B._Cooper"
				},
				{
					"text": "Jimmy Hoffa's disappearance",
					"aliases": ["jimmy hoffa", "hoffa"],
					"tier": "uncommon",
					"fact": "The former Teamsters union president vanished from a Michigan restaurant parking lot in July 1975 and was never found.",
					"source": "https://en.wikipedia.org/wiki/Jimmy_Hoffa"
				},
				{
					"text": "Nazca Lines",
					"aliases": ["nazca"],
					"tier": "uncommon",
					"fact": "Hundreds of gigantic geometric lines and animal geoglyphs etched into Peru's desert floor over 1,500 years ago remain a subject of scholarly debate.",
					"source": "https://en.wikipedia.org/wiki/Nazca_Lines"
				},
				{
					"text": "Alcatraz 1962 escape",
					"aliases": [
						"alcatraz escape",
						"frank morris",
						"anglin brothers"
					],
					"tier": "uncommon",
					"fact": "Three inmates escaped Alcatraz using papier-mâché decoy heads and a raincoat raft; officials never proved whether they drowned or survived.",
					"source": "https://en.wikipedia.org/wiki/June_1962_Alcatraz_escape"
				},
				{
					"text": "Black Dahlia",
					"aliases": ["elizabeth short"],
					"tier": "uncommon",
					"fact": "The 1947 Los Angeles murder of aspiring actress Elizabeth Short became one of the most sensational unsolved cases in American history.",
					"source": "https://en.wikipedia.org/wiki/Black_Dahlia"
				},
				{
					"text": "Wow! signal",
					"aliases": ["wow signal"],
					"tier": "uncommon",
					"fact": "In 1977, an Ohio radio telescope picked up a 72-second narrowband signal from deep space so striking astronomer Jerry Ehman wrote Wow! in red ink.",
					"source": "https://en.wikipedia.org/wiki/Wow!_signal"
				},
				{
					"text": "Kryptos sculpture",
					"aliases": ["kryptos", "cia sculpture"],
					"tier": "rare",
					"fact": "Installed at CIA headquarters in 1990, three of the four encrypted copper-plate messages have been solved, while the fourth passage remains unbroken.",
					"source": "https://en.wikipedia.org/wiki/Kryptos"
				},
				{
					"text": "Somerton Man",
					"aliases": ["tamam shud", "taman shud"],
					"tier": "rare",
					"fact": "Found dead on an Australian beach in 1948 with a Persian phrase sewn into his pocket; DNA identified him in 2022, though his cause of death remains mysterious.",
					"source": "https://en.wikipedia.org/wiki/Somerton_Man"
				},
				{
					"text": "Tunguska event",
					"aliases": ["tunguska"],
					"tier": "rare",
					"fact": "In 1908, a massive airburst flattened 80 million trees across 830 square miles of Siberia without leaving an impact crater.",
					"source": "https://en.wikipedia.org/wiki/Tunguska_event"
				},
				{
					"text": "Princes in the Tower",
					"aliases": ["princes in the tower", "edward v"],
					"tier": "rare",
					"fact": "Twelve-year-old King Edward V and his brother vanished inside the Tower of London in 1483 after their uncle Richard III took the throne.",
					"source": "https://en.wikipedia.org/wiki/Princes_in_the_Tower"
				},
				{
					"text": "Max Headroom signal hijacking",
					"aliases": ["max headroom", "max headroom hijacking"],
					"tier": "rare",
					"fact": "In November 1987, an unidentified prankster in a Max Headroom mask briefly hijacked two Chicago television broadcasts on live air.",
					"source": "https://en.wikipedia.org/wiki/Max_Headroom_signal_hijacking"
				},
				{
					"text": "Man in the Iron Mask",
					"aliases": ["iron mask"],
					"tier": "rare",
					"fact": "A masked prisoner held in French fortresses including the Bastille for 34 years died in 1703 without his true identity ever being verified.",
					"source": "https://en.wikipedia.org/wiki/Man_in_the_Iron_Mask"
				},
				{
					"text": "Flannan Isles Lighthouse",
					"aliases": ["flannan isles", "eilean mor"],
					"tier": "rare",
					"fact": "All three lighthouse keepers on a remote Scottish island vanished without a trace in December 1900, leaving an untouched meal on the table.",
					"source": "https://en.wikipedia.org/wiki/Flannan_Isles_Lighthouse"
				},
				{
					"text": "Dancing Plague of 1518",
					"aliases": ["dancing plague", "strasbourg dancing plague"],
					"tier": "rare",
					"fact": "In July 1518, hundreds of residents of Strasbourg began dancing uncontrollably in the streets for weeks; historians still debate the cause.",
					"source": "https://en.wikipedia.org/wiki/Dancing_plague_of_1518"
				},
				{
					"text": "Taos Hum",
					"aliases": ["the hum", "taos"],
					"tier": "rare",
					"fact": "Since the early 1990s, a small percentage of residents in Taos, New Mexico, have reported a persistent low-frequency hum with no confirmed source.",
					"source": "https://en.wikipedia.org/wiki/The_Hum"
				},
				{
					"text": "Linear A script",
					"aliases": ["linear a", "minoan script"],
					"tier": "deep",
					"fact": "While Linear B was deciphered as early Greek in 1952, ancient Crete's older Linear A writing system remains completely unreadable.",
					"source": "https://en.wikipedia.org/wiki/Linear_A"
				},
				{
					"text": "Phaistos Disc",
					"aliases": ["phaistos disk"],
					"tier": "deep",
					"fact": "A fired clay disc from Bronze Age Crete stamped with 45 unique symbols arranged in a spiral that has baffled linguists since 1908.",
					"source": "https://en.wikipedia.org/wiki/Phaistos_Disc"
				},
				{
					"text": "Sodder children disappearance",
					"aliases": ["sodder children"],
					"tier": "deep",
					"fact": "After a Christmas Eve 1945 house fire in West Virginia, five children vanished yet no skeletal remains were found in the ashes.",
					"source": "https://en.wikipedia.org/wiki/Sodder_children_disappearance"
				},
				{
					"text": "Isdal Woman",
					"aliases": ["isdal"],
					"tier": "deep",
					"fact": "An unidentified woman found dead in Norway's Ice Valley in 1970 carried coded notes, wigs, and nine fake passports.",
					"source": "https://en.wikipedia.org/wiki/Isdal_Woman"
				},
				{
					"text": "Lead Masks Case",
					"aliases": ["lead masks", "vintem hill"],
					"tier": "deep",
					"fact": "In 1966, two Brazilian electronics technicians were found dead on a hillside wearing raincoats, lead eye masks, and carrying a cryptic note.",
					"source": "https://en.wikipedia.org/wiki/Lead_Masks_Case"
				},
				{
					"text": "Roman dodecahedron",
					"aliases": ["roman dodecahedra"],
					"tier": "deep",
					"fact": "Over a hundred hollow 12-sided bronze objects with knobs have been dug up across Roman Europe, yet no ancient text mentions their purpose.",
					"source": "https://en.wikipedia.org/wiki/Roman_dodecahedron"
				},
				{
					"text": "Hinterkaifeck murders",
					"aliases": ["hinterkaifeck"],
					"tier": "deep",
					"fact": "In 1922, footprints in snow led only into a remote Bavarian farmhouse where someone stayed for days feeding the cattle after killing six residents.",
					"source": "https://en.wikipedia.org/wiki/Hinterkaifeck_murders"
				}
			]
		},
		{
			"id": "vanished-people",
			"prompt": "Name a famous person who mysteriously vanished",
			"category": "Vanished",
			"answers": [
				{
					"text": "Amelia Earhart",
					"aliases": ["earhart"],
					"tier": "common",
					"fact": "Disappeared with navigator Fred Noonan over the Pacific Ocean in July 1937 while attempting to fly around the globe.",
					"source": "https://en.wikipedia.org/wiki/Amelia_Earhart"
				},
				{
					"text": "Jimmy Hoffa",
					"aliases": ["hoffa"],
					"tier": "common",
					"fact": "The powerful Teamsters union leader vanished outside a Detroit-area restaurant in July 1975 and was declared legally dead in 1982.",
					"source": "https://en.wikipedia.org/wiki/Jimmy_Hoffa"
				},
				{
					"text": "D. B. Cooper",
					"aliases": ["db cooper", "dan cooper"],
					"tier": "common",
					"fact": "After parachuting from a hijacked plane in 1971 with $200,000, the skyjacker vanished without a confirmed trace.",
					"source": "https://en.wikipedia.org/wiki/D._B._Cooper"
				},
				{
					"text": "Glenn Miller",
					"aliases": ["miller"],
					"tier": "common",
					"fact": "The beloved swing bandleader's single-engine plane disappeared over the English Channel in thick fog in December 1944.",
					"source": "https://en.wikipedia.org/wiki/Glenn_Miller"
				},
				{
					"text": "Agatha Christie",
					"aliases": ["christie"],
					"tier": "common",
					"fact": "In December 1926, the mystery author vanished for 11 days, sparking a massive manhunt before she was found registered at a spa hotel.",
					"source": "https://en.wikipedia.org/wiki/Agatha_Christie"
				},
				{
					"text": "Madeleine McCann",
					"aliases": ["mccann"],
					"tier": "common",
					"fact": "The three-year-old British girl vanished from a Portuguese holiday apartment in May 2007, prompting one of Europe's largest searches.",
					"source": "https://en.wikipedia.org/wiki/Disappearance_of_Madeleine_McCann"
				},
				{
					"text": "Natalee Holloway",
					"aliases": ["holloway"],
					"tier": "common",
					"fact": "The American teenager disappeared on a high school graduation trip to Aruba in 2005; in 2023 Joran van der Sloot confessed to killing her.",
					"source": "https://en.wikipedia.org/wiki/Disappearance_of_Natalee_Holloway"
				},
				{
					"text": "Harold Holt",
					"aliases": ["holt"],
					"tier": "uncommon",
					"fact": "Australia's sitting prime minister went swimming at Cheviot Beach in December 1967 and never came back; Australians later named a swimming pool after him.",
					"source": "https://en.wikipedia.org/wiki/Disappearance_of_Harold_Holt"
				},
				{
					"text": "Roald Amundsen",
					"aliases": ["amundsen"],
					"tier": "uncommon",
					"fact": "The first explorer to reach the South Pole vanished in the Arctic in 1928 while flying a rescue mission for a crashed airship.",
					"source": "https://en.wikipedia.org/wiki/Roald_Amundsen"
				},
				{
					"text": "Percy Fawcett",
					"aliases": ["fawcett", "colonel fawcett"],
					"tier": "uncommon",
					"fact": "The British explorer vanished in the Brazilian Amazon in 1925 with his son while searching for a fabled ancient city he called Z.",
					"source": "https://en.wikipedia.org/wiki/Percy_Fawcett"
				},
				{
					"text": "Michael Rockefeller",
					"aliases": ["rockefeller"],
					"tier": "uncommon",
					"fact": "The 23-year-old son of New York Governor Nelson Rockefeller vanished in 1961 after his boat capsized off Netherlands New Guinea.",
					"source": "https://en.wikipedia.org/wiki/Michael_Rockefeller"
				},
				{
					"text": "Ambrose Bierce",
					"aliases": ["bierce"],
					"tier": "uncommon",
					"fact": "The sharp-tongued Civil War writer traveled into revolutionary Mexico at age 71 in late 1913 and was never seen again.",
					"source": "https://en.wikipedia.org/wiki/Ambrose_Bierce"
				},
				{
					"text": "Frank Morris",
					"aliases": ["morris", "anglin brothers"],
					"tier": "uncommon",
					"fact": "Mastermind of the 1962 Alcatraz escape who paddled into San Francisco Bay on a raincoat raft and was never recaptured.",
					"source": "https://en.wikipedia.org/wiki/Frank_Morris_(criminal)"
				},
				{
					"text": "Antoine de Saint-Exupéry",
					"aliases": ["saint exupery", "little prince author"],
					"tier": "uncommon",
					"fact": "The author of The Little Prince vanished on a WWII reconnaissance flight over the Mediterranean in 1944; his plane's wreckage was found in 2000.",
					"source": "https://en.wikipedia.org/wiki/Antoine_de_Saint-Exup%C3%A9ry"
				},
				{
					"text": "Henry Hudson",
					"aliases": ["hudson"],
					"tier": "uncommon",
					"fact": "In June 1611, mutinous crewmen set the English explorer and his teenage son adrift in a small boat in Hudson Bay.",
					"source": "https://en.wikipedia.org/wiki/Henry_Hudson"
				},
				{
					"text": "Raoul Wallenberg",
					"aliases": ["wallenberg"],
					"tier": "uncommon",
					"fact": "The Swedish diplomat who saved tens of thousands of Hungarian Jews disappeared into Soviet custody in January 1945.",
					"source": "https://en.wikipedia.org/wiki/Raoul_Wallenberg"
				},
				{
					"text": "Richey Edwards",
					"aliases": ["edwards", "manic street preachers"],
					"tier": "rare",
					"fact": "The lyricist and guitarist of the Manic Street Preachers vanished in February 1995 the day before a US tour, leaving his car near the Severn Bridge.",
					"source": "https://en.wikipedia.org/wiki/Richey_Edwards"
				},
				{
					"text": "Judge Joseph Force Crater",
					"aliases": ["judge crater", "joseph crater"],
					"tier": "rare",
					"fact": "A New York Supreme Court justice stepped into a Manhattan cab in August 1930 and vanished, earning the nickname the missingest man in New York.",
					"source": "https://en.wikipedia.org/wiki/Joseph_Force_Crater"
				},
				{
					"text": "Lord Lucan",
					"aliases": ["lucan", "richard bingham"],
					"tier": "rare",
					"fact": "A British aristocrat vanished in November 1974 after his children's nanny was found murdered at his London home, sparking decades of global sightings.",
					"source": "https://en.wikipedia.org/wiki/John_Bingham,_7th_Earl_of_Lucan"
				},
				{
					"text": "Jim Sullivan",
					"aliases": ["sullivan", "u f o musician"],
					"tier": "rare",
					"fact": "In 1975, six years after recording an album called U.F.O., the folk-rock singer vanished in the New Mexico desert leaving his guitar in his car.",
					"source": "https://en.wikipedia.org/wiki/Jim_Sullivan_(singer-songwriter)"
				},
				{
					"text": "Maura Murray",
					"aliases": ["murray"],
					"tier": "rare",
					"fact": "A 21-year-old nursing student vanished minutes after crashing her car on a rural New Hampshire road in February 2004.",
					"source": "https://en.wikipedia.org/wiki/Disappearance_of_Maura_Murray"
				},
				{
					"text": "John Franklin",
					"aliases": ["sir john franklin", "franklin expedition"],
					"tier": "rare",
					"fact": "Royal Navy explorer who vanished with 128 men seeking the Northwest Passage in 1845; his sunken ships Erebus and Terror were found in 2014 and 2016.",
					"source": "https://en.wikipedia.org/wiki/John_Franklin"
				},
				{
					"text": "Connie Converse",
					"aliases": ["converse"],
					"tier": "rare",
					"fact": "A pioneering 1950s singer-songwriter packed her Volkswagen Beetle in 1974 to start a new life and vanished before her recordings gained cult fame.",
					"source": "https://en.wikipedia.org/wiki/Connie_Converse"
				},
				{
					"text": "Brian Shaffer",
					"aliases": ["shaffer"],
					"tier": "rare",
					"fact": "Security cameras recorded the Ohio State medical student entering a Columbus bar in 2006, yet no camera ever showed him leaving.",
					"source": "https://en.wikipedia.org/wiki/Disappearance_of_Brian_Shaffer"
				},
				{
					"text": "Virginia Dare",
					"aliases": ["dare"],
					"tier": "rare",
					"fact": "Born in 1587 as the first English child born in North America, she vanished alongside the entire Roanoke Colony before supply ships returned.",
					"source": "https://en.wikipedia.org/wiki/Virginia_Dare"
				},
				{
					"text": "Louis Le Prince",
					"aliases": ["le prince"],
					"tier": "deep",
					"fact": "A French pioneer who filmed the earliest surviving motion picture in 1888 vanished off a train to Paris just weeks before his US debut.",
					"source": "https://en.wikipedia.org/wiki/Louis_Le_Prince"
				},
				{
					"text": "Ettore Majorana",
					"aliases": ["majorana"],
					"tier": "deep",
					"fact": "Enrico Fermi called him a genius on par with Galileo before the Italian theoretical physicist boarded a ferry to Naples in 1938 and vanished.",
					"source": "https://en.wikipedia.org/wiki/Ettore_Majorana"
				},
				{
					"text": "Jim Thompson",
					"aliases": ["thai silk king"],
					"tier": "deep",
					"fact": "A former OSS officer who revived Thailand's silk industry went for an afternoon walk in Malaysia's Cameron Highlands in 1967 and never returned.",
					"source": "https://en.wikipedia.org/wiki/Jim_Thompson_(designer)"
				},
				{
					"text": "Donald Crowhurst",
					"aliases": ["crowhurst"],
					"tier": "deep",
					"fact": "An amateur sailor who faked radio positions during a 1968 round-the-world race vanished from his trimaran, leaving behind notebooks of his deception.",
					"source": "https://en.wikipedia.org/wiki/Donald_Crowhurst"
				},
				{
					"text": "Barbara Newhall Follett",
					"aliases": ["follett"],
					"tier": "deep",
					"fact": "A literary child prodigy who published her first novel at age 12 walked out of her Brookline apartment in 1939 with $30 and disappeared forever.",
					"source": "https://en.wikipedia.org/wiki/Barbara_Newhall_Follett"
				},
				{
					"text": "Lars Mittank",
					"aliases": ["mittank"],
					"tier": "deep",
					"fact": "In 2014, airport CCTV captured the German tourist abruptly sprinting out of Varna Airport in Bulgaria and climbing a fence into the forest.",
					"source": "https://en.wikipedia.org/wiki/Disappearance_of_Lars_Mittank"
				},
				{
					"text": "Everett Ruess",
					"aliases": ["ruess"],
					"tier": "deep",
					"fact": "A 20-year-old artist and wilderness wanderer vanished in southern Utah's canyonlands in 1934, leaving only his burros and the word NEMO carved in stone.",
					"source": "https://en.wikipedia.org/wiki/Everett_Ruess"
				}
			]
		},
		{
			"id": "hoaxes",
			"prompt": "Name a famous hoax",
			"category": "Hoaxes & Fakes",
			"answers": [
				{
					"text": "War of the Worlds broadcast",
					"aliases": ["war of the worlds", "orson welles"],
					"keywords": [["war of the worlds"]],
					"tier": "common",
					"fact": "Orson Welles's 1938 Halloween radio drama mimicked live news bulletins of a Martian invasion, though later historians found the nationwide panic was exaggerated.",
					"source": "https://en.wikipedia.org/wiki/The_War_of_the_Worlds_(1938_radio_drama)"
				},
				{
					"text": "Loch Ness Monster Surgeon's Photograph",
					"aliases": [
						"surgeons photograph",
						"loch ness photo",
						"nessie photo"
					],
					"keywords": [["surgeon", "photo"], ["loch ness"]],
					"tier": "common",
					"fact": "For 60 years the iconic 1934 photo was treated as Nessie proof until a deathbed confession revealed it was a toy submarine fitted with a sculpted neck.",
					"source": "https://en.wikipedia.org/wiki/Loch_Ness_Monster"
				},
				{
					"text": "Crop circles",
					"aliases": ["crop circle", "doug and dave"],
					"keywords": [["crop circle"]],
					"tier": "common",
					"fact": "In 1991, British retirees Doug Bower and Dave Chorley admitted flattening hundreds of intricate crop patterns across England using wooden planks and rope.",
					"source": "https://en.wikipedia.org/wiki/Crop_circle"
				},
				{
					"text": "Balloon Boy",
					"aliases": ["balloon boy hoax", "falcon heene"],
					"keywords": [["balloon boy"]],
					"tier": "common",
					"fact": "In 2009, millions watched live TV chasing a runaway silver helium balloon supposedly carrying six-year-old Falcon Heene, who was actually hiding in the attic.",
					"source": "https://en.wikipedia.org/wiki/Balloon_boy_hoax"
				},
				{
					"text": "Piltdown Man",
					"aliases": ["piltdown"],
					"keywords": [["piltdown"]],
					"tier": "common",
					"fact": "Fossils unveiled in 1912 as humanity's missing link fooled scientists for 40 years before tests proved they combined a human skull with an orangutan jaw.",
					"source": "https://en.wikipedia.org/wiki/Piltdown_Man"
				},
				{
					"text": "Bigfoot Patterson-Gimlin or Ray Wallace tracks",
					"aliases": [
						"ray wallace bigfoot",
						"bigfoot tracks",
						"georgia bigfoot"
					],
					"keywords": [["ray wallace"], ["bigfoot"]],
					"tier": "common",
					"fact": "After Ray Wallace died in 2002, his family revealed the giant wooden feet he used to stamp famous 1958 footprints that popularized the name Bigfoot.",
					"source": "https://en.wikipedia.org/wiki/Ray_Wallace"
				},
				{
					"text": "Y2K bug panic",
					"aliases": ["y2k"],
					"keywords": [["y2k"]],
					"tier": "common",
					"fact": "While engineers genuinely fixed real two-digit year code bugs beforehand, doomsday claims of planes falling from the sky at midnight 2000 proved wildly overblown.",
					"source": "https://en.wikipedia.org/wiki/Year_2000_problem"
				},
				{
					"text": "Cardiff Giant",
					"aliases": ["petrified giant"],
					"keywords": [["cardiff giant"]],
					"tier": "uncommon",
					"fact": "In 1869, George Hull buried a 10-foot carved gypsum statue in New York to mock literalists; P. T. Barnum later made a fake copy of the fake.",
					"source": "https://en.wikipedia.org/wiki/Cardiff_Giant"
				},
				{
					"text": "Fiji Mermaid",
					"aliases": ["feejee mermaid"],
					"keywords": [["fiji mermaid"], ["feejee"]],
					"tier": "uncommon",
					"fact": "Exhibited by P. T. Barnum in 1842, the mummified curiosity was actually the torso of a juvenile monkey stitched onto the tail of a large fish.",
					"source": "https://en.wikipedia.org/wiki/Fiji_mermaid"
				},
				{
					"text": "Cottingley Fairies",
					"aliases": ["cottingley"],
					"keywords": [["cottingley"]],
					"tier": "uncommon",
					"fact": "Two Yorkshire cousins fooled Sherlock Holmes creator Arthur Conan Doyle in 1917 with photographs of paper fairy cutouts propped up by hatpins.",
					"source": "https://en.wikipedia.org/wiki/Cottingley_Fairies"
				},
				{
					"text": "Spaghetti-tree hoax",
					"aliases": ["bbc spaghetti tree", "spaghetti tree"],
					"keywords": [["spaghetti", "tree"]],
					"tier": "uncommon",
					"fact": "On April Fools' Day 1957, the BBC aired a serious news report on Swiss farmers harvesting noodles from trees, prompting viewers to ask how to grow one.",
					"source": "https://en.wikipedia.org/wiki/Spaghetti-tree_hoax"
				},
				{
					"text": "Mechanical Turk",
					"aliases": ["the turk", "chess automaton"],
					"keywords": [["mechanical turk"]],
					"tier": "uncommon",
					"fact": "An 18th-century clockwork chess machine defeated Napoleon and Benjamin Franklin for 84 years while concealing a live human chess master hidden inside its cabinet.",
					"source": "https://en.wikipedia.org/wiki/Mechanical_Turk"
				},
				{
					"text": "Alien Autopsy film",
					"aliases": ["santilli film", "alien autopsy"],
					"keywords": [["alien autopsy"]],
					"tier": "uncommon",
					"fact": "Broadcast globally in 1995 as top-secret 1947 Roswell footage, producer Ray Santilli later admitted it was filmed in a London flat using a rubber dummy.",
					"source": "https://en.wikipedia.org/wiki/Alien_autopsy"
				},
				{
					"text": "Hitler Diaries",
					"aliases": ["konrad kujau", "hitler diary"],
					"keywords": [["hitler", "diar"]],
					"tier": "uncommon",
					"fact": "German magazine Stern paid 9.3 million marks in 1983 for 60 notebooks that forensic tests quickly proved were written on modern paper with modern ink.",
					"source": "https://en.wikipedia.org/wiki/Hitler_Diaries"
				},
				{
					"text": "Dihydrogen monoxide parody",
					"aliases": ["dihydrogen monoxide", "dhmo"],
					"keywords": [["dihydrogen"]],
					"tier": "uncommon",
					"fact": "Petitions warning about a deadly chemical found in acid rain and tumors regularly trick people into voting to ban plain water.",
					"source": "https://en.wikipedia.org/wiki/Dihydrogen_monoxide_parody"
				},
				{
					"text": "Bonsai Kitten",
					"aliases": ["bonsai kittens"],
					"keywords": [["bonsai", "kitten"]],
					"tier": "uncommon",
					"fact": "A 2000 satirical website created by an MIT student claiming to grow cats in square glass jars sparked international outrage and an FBI inquiry.",
					"source": "https://en.wikipedia.org/wiki/Bonsai_Kitten"
				},
				{
					"text": "Great Moon Hoax",
					"aliases": ["moon hoax", "1835 moon hoax"],
					"keywords": [["moon hoax"]],
					"tier": "rare",
					"fact": "In 1835, the New York Sun boosted circulation with six front-page articles claiming a giant telescope had spotted bat-winged people and unicorns on the Moon.",
					"source": "https://en.wikipedia.org/wiki/Great_Moon_Hoax"
				},
				{
					"text": "Taco Liberty Bell",
					"aliases": ["taco bell liberty bell"],
					"keywords": [["taco", "liberty"]],
					"tier": "rare",
					"fact": "On April 1, 1996, Taco Bell ran full-page ads announcing it had bought the Liberty Bell to help cut the national debt, drawing thousands of angry calls.",
					"source": "https://en.wikipedia.org/wiki/Taco_Liberty_Bell"
				},
				{
					"text": "Pacific Northwest tree octopus",
					"aliases": ["tree octopus"],
					"keywords": [["tree octopus"]],
					"tier": "rare",
					"fact": "Created in 1998 as a joke website, educators now use the fake endangered arboreal octopus to test whether students fact-check online sources.",
					"source": "https://en.wikipedia.org/wiki/Pacific_Northwest_tree_octopus"
				},
				{
					"text": "Sokal affair",
					"aliases": ["sokal hoax", "alan sokal"],
					"keywords": [["sokal"]],
					"tier": "rare",
					"fact": "In 1996, physicist Alan Sokal submitted a jargon-filled nonsense paper claiming gravity is a social construct—and a leading humanities journal published it.",
					"source": "https://en.wikipedia.org/wiki/Sokal_affair"
				},
				{
					"text": "Birds Aren't Real",
					"aliases": ["birds arent real"],
					"keywords": [["birds", "real"]],
					"tier": "rare",
					"fact": "Started by college student Peter McIndoe in 2017, the satirical movement holds real rallies claiming US birds were replaced with government surveillance drones.",
					"source": "https://en.wikipedia.org/wiki/Birds_Aren%27t_Real"
				},
				{
					"text": "Dreadnought hoax",
					"aliases": ["horace de vere cole"],
					"keywords": [["dreadnought"]],
					"tier": "rare",
					"fact": "In 1910, pranksters including Virginia Woolf disguised themselves as Abyssinian royalty and received a full VIP tour of the Royal Navy's flagship.",
					"source": "https://en.wikipedia.org/wiki/Dreadnought_hoax"
				},
				{
					"text": "Amityville Horror",
					"aliases": ["amityville"],
					"keywords": [["amityville"]],
					"tier": "rare",
					"fact": "A bestselling 1977 book and film claimed demonic hauntings drove the Lutz family out of a Long Island home, though investigators and lawyers later disputed it.",
					"source": "https://en.wikipedia.org/wiki/The_Amityville_Horror"
				},
				{
					"text": "Tasaday tribe controversy",
					"aliases": ["tasaday"],
					"keywords": [["tasaday"]],
					"tier": "rare",
					"fact": "Hailed in 1971 as a Stone Age Philippine cave tribe untouched by civilization, later reporters found them wearing jeans and living in nearby villages.",
					"source": "https://en.wikipedia.org/wiki/Tasaday"
				},
				{
					"text": "San Serriffe",
					"aliases": ["san serriffe island"],
					"keywords": [["serriffe"]],
					"tier": "rare",
					"fact": "In 1977, The Guardian printed a seven-page travel supplement for a fictional semicolon-shaped island nation named after typography terms like Upper Caisse.",
					"source": "https://en.wikipedia.org/wiki/San_Serriffe"
				},
				{
					"text": "Beringers Lying Stones",
					"aliases": ["lying stones", "beringer"],
					"keywords": [["lying stones"], ["beringer"]],
					"tier": "deep",
					"fact": "In 1725, jealous colleagues carved fake limestone fossils of spiders and Hebrew letters and planted them for German professor Johann Beringer to publish.",
					"source": "https://en.wikipedia.org/wiki/W%C3%BCrzburg_L%C3%BCgensteine"
				},
				{
					"text": "Berners Street hoax",
					"aliases": ["berners street", "theodore hook"],
					"keywords": [["berners street"]],
					"tier": "deep",
					"fact": "On a bet in 1810, writer Theodore Hook sent thousands of letters summoning chimney sweeps, doctors, pianos, and the Lord Mayor to one London house.",
					"source": "https://en.wikipedia.org/wiki/Berners_Street_hoax"
				},
				{
					"text": "Archaeoraptor",
					"aliases": ["piltdown chicken"],
					"keywords": [["archaeoraptor"]],
					"tier": "deep",
					"fact": "National Geographic unveiled a feathered dinosaur fossil in 1999 before CT scans exposed it as a smuggler's composite glued from two different species.",
					"source": "https://en.wikipedia.org/wiki/Archaeoraptor"
				},
				{
					"text": "Bielefeld conspiracy",
					"aliases": ["bielefeld"],
					"keywords": [["bielefeld"]],
					"tier": "deep",
					"fact": "A running German internet joke since 1994 insists the real city of Bielefeld does not exist; in 2019 the city offered €1 million for proof of its non-existence.",
					"source": "https://en.wikipedia.org/wiki/Bielefeld_conspiracy"
				},
				{
					"text": "George Psalmanazar",
					"aliases": ["psalmanazar", "formosa hoax"],
					"keywords": [["psalmanazar"]],
					"tier": "deep",
					"fact": "A blonde Frenchman convinced 18th-century London society he was the first native of Formosa, inventing a whole language, alphabet, and calendar from scratch.",
					"source": "https://en.wikipedia.org/wiki/George_Psalmanazar"
				},
				{
					"text": "Mary Toft rabbit hoax",
					"aliases": ["mary toft", "rabbit hoax"],
					"keywords": [["mary toft"]],
					"tier": "deep",
					"fact": "In 1726, Englishwoman Mary Toft briefly convinced royal surgeons she was giving birth to rabbits before confessing the stunt under hospital watch.",
					"source": "https://en.wikipedia.org/wiki/Mary_Toft"
				},
				{
					"text": "Shinichi Fujimura archaeology hoax",
					"aliases": ["fujimura", "gods hands"],
					"keywords": [["fujimura"]],
					"tier": "deep",
					"fact": "Nicknamed God's Hands for uncovering Japan's oldest artifacts, the amateur archaeologist was caught on hidden news video burying stone tools himself in 2000.",
					"source": "https://en.wikipedia.org/wiki/Shinichi_Fujimura"
				}
			]
		},
		{
			"id": "con-artists",
			"prompt": "Name a famous con artist or scammer",
			"category": "Hoaxes & Fakes",
			"answers": [
				{
					"text": "Bernie Madoff",
					"aliases": ["madoff"],
					"tier": "common",
					"fact": "Ran the largest Ponzi scheme in history, defrauding investors out of roughly $64.8 billion on paper before his 2008 arrest.",
					"source": "https://en.wikipedia.org/wiki/Bernie_Madoff"
				},
				{
					"text": "Frank Abagnale",
					"aliases": ["abagnale", "catch me if you can"],
					"tier": "common",
					"fact": "Inspired Catch Me If You Can with tales of posing as a pilot and doctor—though recent reporters found many of his wildest stories were also fabricated.",
					"source": "https://en.wikipedia.org/wiki/Frank_Abagnale"
				},
				{
					"text": "Elizabeth Holmes",
					"aliases": ["holmes", "theranos"],
					"tier": "common",
					"fact": "Raised over $700 million for Theranos claiming a single drop of blood could run hundreds of lab tests before being convicted of investor fraud.",
					"source": "https://en.wikipedia.org/wiki/Elizabeth_Holmes"
				},
				{
					"text": "Charles Ponzi",
					"aliases": ["ponzi"],
					"tier": "common",
					"fact": "Promised 50 percent profits in 45 days using postal reply coupons in 1920, paying early investors with new deposits and giving his name to Ponzi schemes.",
					"source": "https://en.wikipedia.org/wiki/Charles_Ponzi"
				},
				{
					"text": "Anna Delvey",
					"aliases": [
						"anna sorokin",
						"sorokin",
						"delvey"
					],
					"tier": "common",
					"fact": "Posed as a wealthy German heiress in New York City, living in luxury hotels and nearly securing a $22 million bank loan before her 2017 arrest.",
					"source": "https://en.wikipedia.org/wiki/Anna_Sorokin"
				},
				{
					"text": "Sam Bankman-Fried",
					"aliases": ["sbf", "bankman fried"],
					"tier": "common",
					"fact": "Co-founder of crypto exchange FTX convicted in 2023 of stealing billions in customer deposits to cover trading losses and real estate.",
					"source": "https://en.wikipedia.org/wiki/Sam_Bankman-Fried"
				},
				{
					"text": "Jordan Belfort",
					"aliases": ["belfort", "wolf of wall street"],
					"tier": "common",
					"fact": "Built penny-stock brokerage Stratton Oakmont into a pump-and-dump boiler room, inspiring The Wolf of Wall Street after his 1999 fraud guilty plea.",
					"source": "https://en.wikipedia.org/wiki/Jordan_Belfort"
				},
				{
					"text": "Billy McFarland",
					"aliases": ["mcfarland", "fyre festival"],
					"tier": "uncommon",
					"fact": "Promoted 2017's Fyre Festival as a luxury Bahamian music paradise that delivered disaster tents and cheese sandwiches, landing him in federal prison.",
					"source": "https://en.wikipedia.org/wiki/Billy_McFarland"
				},
				{
					"text": "Simon Leviev",
					"aliases": ["tinder swindler", "shimon hayut"],
					"tier": "uncommon",
					"fact": "Posing as the heir to a diamond empire on Tinder, he flew dates on private jets before persuading victims to take out loans for fake emergencies.",
					"source": "https://en.wikipedia.org/wiki/Simon_Leviev"
				},
				{
					"text": "Victor Lustig",
					"aliases": ["lustig", "man who sold the eiffel tower"],
					"tier": "uncommon",
					"fact": "Famously conned a Parisian scrap-metal dealer into buying the Eiffel Tower in 1925, and even convinced Al Capone to invest $50,000.",
					"source": "https://en.wikipedia.org/wiki/Victor_Lustig"
				},
				{
					"text": "George C. Parker",
					"aliases": ["george parker", "brooklyn bridge"],
					"tier": "uncommon",
					"fact": "An early 1900s New York grifter who repeatedly sold the Brooklyn Bridge—and even the Statue of Liberty—to gullible newcomers with forged deeds.",
					"source": "https://en.wikipedia.org/wiki/George_C._Parker"
				},
				{
					"text": "Ruja Ignatova",
					"aliases": [
						"cryptoqueen",
						"onecoin",
						"ignatova"
					],
					"tier": "uncommon",
					"fact": "The missing Cryptoqueen behind OneCoin, a fake $4 billion cryptocurrency without a blockchain, has been on the FBI's Ten Most Wanted list since 2022.",
					"source": "https://en.wikipedia.org/wiki/Ruja_Ignatova"
				},
				{
					"text": "Martin Shkreli",
					"aliases": ["shkreli", "pharma bro"],
					"tier": "uncommon",
					"fact": "After infamously hiking a life-saving drug's price by 5,000 percent, he was convicted in 2017 of securities fraud tied to his hedge funds.",
					"source": "https://en.wikipedia.org/wiki/Martin_Shkreli"
				},
				{
					"text": "Belle Gibson",
					"aliases": ["gibson"],
					"tier": "uncommon",
					"fact": "An Australian wellness influencer who built a bestselling app and cookbook around curing terminal brain cancer through diet—which she later admitted she never had.",
					"source": "https://en.wikipedia.org/wiki/Belle_Gibson"
				},
				{
					"text": "Rachel Dolezal",
					"aliases": ["dolezal"],
					"tier": "uncommon",
					"fact": "Served as an NAACP chapter president in Spokane, Washington, until her parents revealed in 2015 that she had misrepresented her ancestry for years.",
					"source": "https://en.wikipedia.org/wiki/Rachel_Dolezal"
				},
				{
					"text": "Allen Stanford",
					"aliases": ["stanford"],
					"tier": "uncommon",
					"fact": "A Texas financier and cricket sponsor sentenced to 110 years in prison in 2012 for running a $7 billion certificate-of-deposit Ponzi scheme.",
					"source": "https://en.wikipedia.org/wiki/Allen_Stanford"
				},
				{
					"text": "Ferdinand Waldo Demara",
					"aliases": ["great imposter", "demara"],
					"tier": "rare",
					"fact": "Known as the Great Impostor, he successfully posed as a monk, a prison warden, and a Royal Canadian Navy surgeon who performed real combat surgeries.",
					"source": "https://en.wikipedia.org/wiki/Ferdinand_Waldo_Demara"
				},
				{
					"text": "Gregor MacGregor",
					"aliases": ["poyais", "macgregor"],
					"tier": "rare",
					"fact": "In the 1820s, the Scottish soldier invented an entire fictional Central American paradise called Poyais and sold land and bonds to hundreds of settlers.",
					"source": "https://en.wikipedia.org/wiki/Gregor_MacGregor"
				},
				{
					"text": "Han van Meegeren",
					"aliases": ["van meegeren"],
					"tier": "rare",
					"fact": "A Dutch painter who forged masterpieces by Johannes Vermeer and sold one to Nazi official Hermann Göring, saving himself from treason charges by painting a fake in court.",
					"source": "https://en.wikipedia.org/wiki/Han_van_Meegeren"
				},
				{
					"text": "Rudy Kurniawan",
					"aliases": ["kurniawan", "wine counterfeiter"],
					"tier": "rare",
					"fact": "Mixed cheap bottles in his California kitchen with vintage labels to sell tens of millions of dollars in counterfeit rare wines to billionaire collectors.",
					"source": "https://en.wikipedia.org/wiki/Rudy_Kurniawan"
				},
				{
					"text": "Soapy Smith",
					"aliases": ["jefferson randolph smith"],
					"tier": "rare",
					"fact": "A Wild West crime boss who earned his nickname selling bars of soap allegedly wrapped with $100 bills—always won by accomplices in the crowd.",
					"source": "https://en.wikipedia.org/wiki/Soapy_Smith"
				},
				{
					"text": "Frédéric Bourdin",
					"aliases": ["chameleon", "bourdin"],
					"tier": "rare",
					"fact": "Nicknamed The Chameleon, the French serial impostor assumed over 500 identities, including successfully posing for months as a missing Texas teenager.",
					"source": "https://en.wikipedia.org/wiki/Fr%C3%A9d%C3%A9ric_Bourdin"
				},
				{
					"text": "Wolfgang Beltracchi",
					"aliases": ["beltracchi"],
					"tier": "rare",
					"fact": "One of history's most prolific art forgers, who fooled museums and auction houses worldwide for decades before a single trace of modern titanium white exposed him.",
					"source": "https://en.wikipedia.org/wiki/Wolfgang_Beltracchi"
				},
				{
					"text": "Christophe Rocancourt",
					"aliases": ["rocancourt", "rockefeller impostor"],
					"tier": "rare",
					"fact": "A French con man who infiltrated Hollywood's elite in the 1990s posing as a French heir to the Rockefeller family.",
					"source": "https://en.wikipedia.org/wiki/Christophe_Rocancourt"
				},
				{
					"text": "Natwarlal",
					"aliases": ["mithilesh kumar srivastava"],
					"tier": "rare",
					"fact": "An infamous Indian con artist known for repeatedly forging signatures to sell national landmarks including the Taj Mahal and the Red Fort to tourists.",
					"source": "https://en.wikipedia.org/wiki/Natwarlal"
				},
				{
					"text": "Cassie Chadwick",
					"aliases": ["chadwick"],
					"tier": "deep",
					"fact": "In the 1890s, she swindled US banks out of millions simply by claiming to be the secret illegitimate daughter of steel tycoon Andrew Carnegie.",
					"source": "https://en.wikipedia.org/wiki/Cassie_Chadwick"
				},
				{
					"text": "Christian Gerhartsreiter",
					"aliases": ["clark rockefeller", "gerhartsreiter"],
					"tier": "deep",
					"fact": "A German immigrant who spent decades living under fake aristocrat identities, most famously as eccentric financier Clark Rockefeller.",
					"source": "https://en.wikipedia.org/wiki/Christian_Gerhartsreiter"
				},
				{
					"text": "Lou Pearlman",
					"aliases": ["pearlman"],
					"tier": "deep",
					"fact": "While managing the Backstreet Boys and NSYNC, the music mogul secretly ran a $300 million Ponzi scheme using fake airlines and talent agencies.",
					"source": "https://en.wikipedia.org/wiki/Lou_Pearlman"
				},
				{
					"text": "Joseph Weil",
					"aliases": ["yellow kid weil", "yellow kid"],
					"tier": "deep",
					"fact": "Known as the Yellow Kid, the early 20th-century Chicago swindler staged entire fake banks with hired actors to part wealthy marks from their money.",
					"source": "https://en.wikipedia.org/wiki/Joseph_Weil"
				},
				{
					"text": "Alves dos Reis",
					"aliases": ["artur alves dos reis", "portuguese bank note crisis"],
					"tier": "deep",
					"fact": "In 1925, he forged official Bank of Portugal contracts so convincingly that Britain's official banknote printer printed him millions in genuine Portuguese currency.",
					"source": "https://en.wikipedia.org/wiki/Alves_dos_Reis"
				},
				{
					"text": "Sarah Howe",
					"aliases": ["ladies deposit"],
					"tier": "deep",
					"fact": "Decades before Charles Ponzi, she ran Boston's Ladies' Deposit in 1879, promising unmarried women 8 percent monthly interest until the pyramid collapsed.",
					"source": "https://en.wikipedia.org/wiki/Sarah_Howe"
				},
				{
					"text": "John Brinkley",
					"aliases": ["goat gland doctor", "brinkley"],
					"tier": "deep",
					"fact": "A medical quack who built a fortune and border-blaster radio empire in the 1920s promoting bogus goat-gland surgeries, nearly winning governor of Kansas.",
					"source": "https://en.wikipedia.org/wiki/John_R._Brinkley"
				}
			]
		},
		{
			"id": "cryptids",
			"prompt": "Name a famous cryptid or legendary creature",
			"category": "Folklore & Cryptids",
			"answers": [
				{
					"text": "Bigfoot",
					"aliases": ["sasquatch"],
					"tier": "common",
					"fact": "Pacific Northwest folklore describes a giant hairy ape-like creature; scientists attribute footprints and sightings to bears, misidentifications, and hoaxes.",
					"source": "https://en.wikipedia.org/wiki/Bigfoot"
				},
				{
					"text": "Loch Ness Monster",
					"aliases": ["nessie"],
					"tier": "common",
					"fact": "Reported in Scotland's Loch Ness since 1933; a 2019 environmental DNA survey found no reptile DNA, only abundant giant European eel DNA.",
					"source": "https://en.wikipedia.org/wiki/Loch_Ness_Monster"
				},
				{
					"text": "Yeti",
					"aliases": ["abominable snowman"],
					"tier": "common",
					"fact": "Himalayan folklore tells of a towering snow-dwelling figure; DNA tests on supposed Yeti hair and bone relics consistently match Himalayan bears.",
					"source": "https://en.wikipedia.org/wiki/Yeti"
				},
				{
					"text": "Chupacabra",
					"aliases": ["el chupacabra", "goat sucker"],
					"tier": "common",
					"fact": "First reported in Puerto Rico in 1995; hairless quadrupeds later captured in Texas and Mexico turned out to be coyotes and dogs with severe mange.",
					"source": "https://en.wikipedia.org/wiki/Chupacabra"
				},
				{
					"text": "Mothman",
					"aliases": ["point pleasant mothman"],
					"tier": "common",
					"fact": "Witnesses in Point Pleasant, West Virginia, reported a red-eyed winged figure in 1966–1967; wildlife biologists point to sandhill cranes or barred owls.",
					"source": "https://en.wikipedia.org/wiki/Mothman"
				},
				{
					"text": "Kraken",
					"aliases": ["giant squid monster"],
					"tier": "common",
					"fact": "Nordic sailors feared an island-sized sea monster off Norway; marine biologists link the legend directly to real 40-foot giant squids.",
					"source": "https://en.wikipedia.org/wiki/Kraken"
				},
				{
					"text": "Jackalope",
					"aliases": ["antlered rabbit"],
					"tier": "common",
					"fact": "Wyoming taxidermist Douglas Herrick created the horned rabbit trophy in 1932, though real rabbits infected with papillomavirus can grow horn-like tumors.",
					"source": "https://en.wikipedia.org/wiki/Jackalope"
				},
				{
					"text": "Jersey Devil",
					"aliases": ["leeds devil"],
					"tier": "uncommon",
					"fact": "New Jersey Pine Barrens folklore blames a cursed 13th child born in 1735—a story partly amplified by rival almanac publisher Benjamin Franklin.",
					"source": "https://en.wikipedia.org/wiki/Jersey_Devil"
				},
				{
					"text": "Wendigo",
					"aliases": ["windigo"],
					"tier": "uncommon",
					"fact": "An Algonquian folklore spirit associated with winter famine and greed, distinct from modern pop-culture depictions with deer antlers.",
					"source": "https://en.wikipedia.org/wiki/Wendigo"
				},
				{
					"text": "Skinwalker",
					"aliases": ["skin-walker", "yee naaldlooshii"],
					"tier": "uncommon",
					"fact": "In Navajo tradition, a shapeshifting practitioner of harmful magic; modern internet lore heavily popularized the term around Utah's Skinwalker Ranch.",
					"source": "https://en.wikipedia.org/wiki/Skin-walker"
				},
				{
					"text": "Ogopogo",
					"aliases": ["naitaka"],
					"tier": "uncommon",
					"fact": "A lake creature said to inhabit British Columbia's Okanagan Lake, named in 1926 after an English music-hall song.",
					"source": "https://en.wikipedia.org/wiki/Ogopogo"
				},
				{
					"text": "Champ",
					"aliases": ["champy", "lake champlain monster"],
					"tier": "uncommon",
					"fact": "Lake Champlain's legendary lake serpent has inspired over 300 sightings since the 1800s and even earned symbolic protection laws in Vermont and New York.",
					"source": "https://en.wikipedia.org/wiki/Champ_(folklore)"
				},
				{
					"text": "Skunk Ape",
					"aliases": ["florida bigfoot", "swamp ape"],
					"tier": "uncommon",
					"fact": "Florida's Everglades cousin to Bigfoot, named for the foul odor reported by witnesses in the 1960s and 1970s.",
					"source": "https://en.wikipedia.org/wiki/Skunk_ape"
				},
				{
					"text": "Yowie",
					"aliases": ["australian bigfoot"],
					"tier": "uncommon",
					"fact": "Australian bush folklore describing an ape-like hominid sighted in the outback since the 19th century.",
					"source": "https://en.wikipedia.org/wiki/Yowie"
				},
				{
					"text": "Thunderbird",
					"aliases": ["giant bird cryptid"],
					"tier": "uncommon",
					"fact": "A powerful supernatural bird across Indigenous North American traditions that cryptid hunters also linked to tall tales of giant Western birds.",
					"source": "https://en.wikipedia.org/wiki/Thunderbird_(mythology)"
				},
				{
					"text": "Megalodon",
					"aliases": ["living megalodon"],
					"tier": "uncommon",
					"fact": "Although internet lore claims the bus-sized prehistoric shark still hides in deep trenches, paleontologists confirm it went extinct around 3.6 million years ago.",
					"source": "https://en.wikipedia.org/wiki/Megalodon"
				},
				{
					"text": "Mokele-mbembe",
					"aliases": ["mokele mbembe"],
					"tier": "rare",
					"fact": "Congo Basin folklore of a large water-dwelling creature that early 20th-century European explorers sensationalized as a surviving sauropod dinosaur.",
					"source": "https://en.wikipedia.org/wiki/Mokele-mbembe"
				},
				{
					"text": "Flatwoods Monster",
					"aliases": ["braxton county monster"],
					"tier": "rare",
					"fact": "In 1952, West Virginia residents investigating a glowing meteor saw a tall spade-headed figure; skeptics identified it as a startled barn owl perched in a tree.",
					"source": "https://en.wikipedia.org/wiki/Flatwoods_monster"
				},
				{
					"text": "Mongolian Death Worm",
					"aliases": ["olgoi khorkhoi"],
					"tier": "rare",
					"fact": "Gobi Desert folklore tells of a bright-red sand worm capable of spitting acid or electric shocks; no physical specimen has ever been found.",
					"source": "https://en.wikipedia.org/wiki/Mongolian_death_worm"
				},
				{
					"text": "Bunyip",
					"aliases": ["australian bunyip"],
					"tier": "rare",
					"fact": "An amphibious creature from Aboriginal Australian traditions said to lurk in swamps and billabongs; some link it to ancestral memories of extinct marsupials.",
					"source": "https://en.wikipedia.org/wiki/Bunyip"
				},
				{
					"text": "Hopkinsville Goblins",
					"aliases": ["kelly hopkinsville", "kentucky goblins"],
					"tier": "rare",
					"fact": "In 1955, a Kentucky farm family claimed silver, big-eared figures surrounded their cabin all night; researchers later blamed aggressive great horned owls.",
					"source": "https://en.wikipedia.org/wiki/Kelly%E2%80%93Hopkinsville_encounter"
				},
				{
					"text": "Beast of Gévaudan",
					"aliases": ["beast of gevaudan", "gevaudan"],
					"tier": "rare",
					"fact": "A real man-eating predator that terrorized southern France in the 1760s; historians believe it was one or more large wolves or wolf-dog hybrids.",
					"source": "https://en.wikipedia.org/wiki/Beast_of_G%C3%A9vaudan"
				},
				{
					"text": "Drop Bear",
					"aliases": ["drop bears"],
					"tier": "rare",
					"fact": "A tongue-in-cheek Australian tall tale told to tourists about ferocious carnivorous koalas that plummet from eucalyptus trees onto unsuspecting hikers.",
					"source": "https://en.wikipedia.org/wiki/Drop_bear"
				},
				{
					"text": "Loveland Frog",
					"aliases": ["loveland frogman"],
					"tier": "rare",
					"fact": "A four-foot upright frog reportedly spotted by an Ohio police officer in 1972—whom the officer himself later suggested was a large tailless pet iguana.",
					"source": "https://en.wikipedia.org/wiki/Loveland_frog"
				},
				{
					"text": "Fresno Nightcrawlers",
					"aliases": ["fresno nightcrawler", "nightcrawlers"],
					"tier": "rare",
					"fact": "Pale, armless, two-legged figures captured on grainy California home security video in 2007 that became a viral internet cryptid.",
					"source": "https://en.wikipedia.org/wiki/List_of_cryptids"
				},
				{
					"text": "Gef the Talking Mongoose",
					"aliases": ["gef", "dalby spook"],
					"tier": "deep",
					"fact": "In the 1930s, a family on the Isle of Man claimed a clever, talking mongoose lived behind their walls, drawing psychic investigators and Fleet Street reporters.",
					"source": "https://en.wikipedia.org/wiki/Gef"
				},
				{
					"text": "Tsuchinoko",
					"aliases": ["bachi hebi"],
					"tier": "deep",
					"fact": "A plump, wide-bodied snake from Japanese folklore said to jump three feet and speak; several Japanese towns still offer cash bounties for capturing one.",
					"source": "https://en.wikipedia.org/wiki/Tsuchinoko"
				},
				{
					"text": "Ningen",
					"aliases": ["antarctic ningen"],
					"tier": "deep",
					"fact": "A modern Japanese internet legend born on 2channel in 2002 describing a pale, whale-sized humanoid figure spotted in icy Antarctic waters.",
					"source": "https://en.wikipedia.org/wiki/Ningen_(folklore)"
				},
				{
					"text": "Mapinguari",
					"aliases": ["mapinguary"],
					"tier": "deep",
					"fact": "Amazonian folklore of a shaggy giant forest beast that some paleontologists suggest may preserve oral memories of prehistoric giant ground sloths.",
					"source": "https://en.wikipedia.org/wiki/Mapinguari"
				},
				{
					"text": "Spring-heeled Jack",
					"aliases": ["spring heeled jack"],
					"tier": "deep",
					"fact": "Victorian London newspapers in 1837 ran sensational reports of a cloaked figure leaping effortlessly over high brick walls.",
					"source": "https://en.wikipedia.org/wiki/Spring-heeled_Jack"
				},
				{
					"text": "Beast of Bodmin Moor",
					"aliases": ["bodmin beast", "alien big cats"],
					"tier": "deep",
					"fact": "Decades of reports of a phantom black panther roaming Cornwall prompted a 1995 British government inquiry that found no breeding wild big cats.",
					"source": "https://en.wikipedia.org/wiki/Beast_of_Bodmin_Moor"
				},
				{
					"text": "Hodag",
					"aliases": ["rhinelander hodag"],
					"tier": "deep",
					"fact": "A horned, spike-backed beast hoaxed by timber cruiser Eugene Shepard in 1893 that became the beloved official mascot of Rhinelander, Wisconsin.",
					"source": "https://en.wikipedia.org/wiki/Hodag"
				}
			]
		},
		{
			"id": "ufo-cases",
			"prompt": "Name a famous UFO sighting or case",
			"category": "Skies & Space",
			"answers": [
				{
					"text": "Roswell incident",
					"aliases": ["roswell", "roswell ufo"],
					"tier": "common",
					"fact": "In July 1947, ranch debris near Roswell, New Mexico, briefly sparked flying-saucer headlines before the Air Force later attributed it to a Project Mogul balloon.",
					"source": "https://en.wikipedia.org/wiki/Roswell_incident"
				},
				{
					"text": "Phoenix Lights",
					"aliases": ["phoenix lights ufo"],
					"tier": "common",
					"fact": "Thousands of Arizona residents saw V-shaped lights across the night sky in March 1997; the Air Force said later lights were military flares.",
					"source": "https://en.wikipedia.org/wiki/Phoenix_Lights"
				},
				{
					"text": "USS Nimitz Tic Tac encounter",
					"aliases": [
						"tic tac ufo",
						"nimitz encounter",
						"david fravor",
						"tic tac"
					],
					"tier": "common",
					"fact": "In 2004, US Navy fighter pilots off California tracked and filmed a white oblong object on radar and infrared; the Pentagon officially released the video in 2020.",
					"source": "https://en.wikipedia.org/wiki/Pentagon_UFO_videos"
				},
				{
					"text": "Area 51 sightings",
					"aliases": ["area 51", "bob lazar"],
					"tier": "common",
					"fact": "Declassified CIA reports confirmed that over half of Cold War UFO reports in the late 1950s and 1960s were actually high-altitude U-2 and A-12 spy planes.",
					"source": "https://en.wikipedia.org/wiki/Area_51"
				},
				{
					"text": "Betty and Barney Hill",
					"aliases": ["hill abduction", "betty and barney"],
					"tier": "common",
					"fact": "In 1961, a New Hampshire couple reported the first widely publicized alien abduction claim after seeing a bright light while driving home from Canada.",
					"source": "https://en.wikipedia.org/wiki/Barney_and_Betty_Hill_incident"
				},
				{
					"text": "Kenneth Arnold sighting",
					"aliases": ["kenneth arnold", "mount rainier ufo"],
					"tier": "common",
					"fact": "In June 1947, pilot Kenneth Arnold reported nine crescent objects skipping like saucers over Mount Rainier, coining the phrase flying saucer.",
					"source": "https://en.wikipedia.org/wiki/Kenneth_Arnold_UFO_sighting"
				},
				{
					"text": "Gimbal and GoFast Navy videos",
					"aliases": [
						"gimbal ufo",
						"gofast ufo",
						"pentagon ufo videos"
					],
					"tier": "common",
					"fact": "Declassified in 2020 alongside the Nimitz footage, two 2015 East Coast Navy jet videos sparked Congressional hearings on Unidentified Anomalous Phenomena.",
					"source": "https://en.wikipedia.org/wiki/Pentagon_UFO_videos"
				},
				{
					"text": "Rendlesham Forest incident",
					"aliases": ["rendlesham", "britains roswell"],
					"tier": "uncommon",
					"fact": "In December 1980, US Air Force personnel stationed in Suffolk, England, logged unexplained lights in the woods; skeptics point to the nearby Orford Ness lighthouse.",
					"source": "https://en.wikipedia.org/wiki/Rendlesham_Forest_incident"
				},
				{
					"text": "Battle of Los Angeles",
					"aliases": ["great los angeles air raid"],
					"tier": "uncommon",
					"fact": "In February 1942, wartime jitters led US anti-aircraft batteries to fire over 1,400 shells into the night sky over Los Angeles at a suspected weather balloon.",
					"source": "https://en.wikipedia.org/wiki/Battle_of_Los_Angeles"
				},
				{
					"text": "Travis Walton",
					"aliases": ["fire in the sky", "walton"],
					"tier": "uncommon",
					"fact": "An Arizona logger vanished for five days in 1975 after coworkers claimed a beam of light struck him, inspiring the film Fire in the Sky.",
					"source": "https://en.wikipedia.org/wiki/Travis_Walton_incident"
				},
				{
					"text": "1952 Washington, D.C. UFO incident",
					"aliases": ["washington dc ufo", "washington flap"],
					"tier": "uncommon",
					"fact": "Over two weekends in July 1952, radar operators at National Airport tracked unexplained blips over the White House, prompting fighter scrambles and a major press conference.",
					"source": "https://en.wikipedia.org/wiki/1952_Washington,_D.C.,_UFO_incident"
				},
				{
					"text": "Ariel School UFO incident",
					"aliases": ["ariel school", "zimbabwe ufo"],
					"tier": "uncommon",
					"fact": "In 1994, over 60 schoolchildren in Ruwa, Zimbabwe, reported seeing a landed craft and small figures near their playground; skeptics note mass suggestion.",
					"source": "https://en.wikipedia.org/wiki/Ariel_School_UFO_incident"
				},
				{
					"text": "O'Hare Airport UFO",
					"aliases": ["chicago ohare ufo", "ohare ufo"],
					"tier": "uncommon",
					"fact": "In November 2006, United Airlines pilots and ramp workers at Chicago's O'Hare reported a hovering dark disc that punched a clean hole through clouds.",
					"source": "https://en.wikipedia.org/wiki/2006_O%27Hare_International_Airport_UFO_sighting"
				},
				{
					"text": "Belgian UFO wave",
					"aliases": ["belgian ufo", "black triangle ufo"],
					"tier": "uncommon",
					"fact": "Between 1989 and 1990, thousands in Belgium reported silent black triangles; the famous Petit-Rechain photo was admitted in 2011 to be a polystyrene hoax.",
					"source": "https://en.wikipedia.org/wiki/Belgian_UFO_wave"
				},
				{
					"text": "Stephenville, Texas UFO",
					"aliases": ["stephenville ufo"],
					"tier": "uncommon",
					"fact": "In January 2008, dozens of Texans reported a massive silent lit object chased by jets; the Air Force later acknowledged ten F-16s were training nearby.",
					"source": "https://en.wikipedia.org/wiki/Stephenville,_Texas#UFO_sightings"
				},
				{
					"text": "Lubbock Lights",
					"aliases": ["lubbock"],
					"tier": "uncommon",
					"fact": "In August 1951, Texas Tech professors and residents saw V-shaped glowing formations glide over Lubbock, which Project Blue Book attributed to city-lit plovers.",
					"source": "https://en.wikipedia.org/wiki/Lubbock_Lights"
				},
				{
					"text": "Kecksburg UFO incident",
					"aliases": ["kecksburg", "kecksburg acorn"],
					"tier": "rare",
					"fact": "In December 1965, a bright fireball streaked across six states toward Kecksburg, Pennsylvania, inspiring legends of a recovered acorn-shaped craft.",
					"source": "https://en.wikipedia.org/wiki/Kecksburg_UFO_incident"
				},
				{
					"text": "Shag Harbour UFO incident",
					"aliases": ["shag harbour", "shag harbor"],
					"tier": "rare",
					"fact": "In October 1967, witnesses and police in Nova Scotia saw glowing lights plunge into the Atlantic, prompting a fruitless Navy diver search.",
					"source": "https://en.wikipedia.org/wiki/Shag_Harbour_UFO_incident"
				},
				{
					"text": "Varginha UFO incident",
					"aliases": ["varginha", "brazil ufo"],
					"tier": "rare",
					"fact": "In 1996, rumors swept Varginha, Brazil, that military units captured a strange creature; an official Brazilian military inquiry found no alien involvement.",
					"source": "https://en.wikipedia.org/wiki/Varginha_UFO_incident"
				},
				{
					"text": "Japan Air Lines Cargo Flight 1628",
					"aliases": ["jal 1628", "alaska ufo"],
					"tier": "rare",
					"fact": "In November 1986, a Japanese 747 crew flying over Alaska reported giant illuminated crafts shadowing their plane for 50 minutes.",
					"source": "https://en.wikipedia.org/wiki/Japan_Air_Lines_Cargo_Flight_1628_incident"
				},
				{
					"text": "Westall UFO",
					"aliases": ["westall", "melbourne ufo"],
					"tier": "rare",
					"fact": "In April 1966, over 200 students and teachers at a Melbourne high school watched a silvery disc descend behind trees before rising rapidly away.",
					"source": "https://en.wikipedia.org/wiki/Westall_UFO"
				},
				{
					"text": "1561 Nuremberg celestial phenomenon",
					"aliases": ["nuremberg ufo", "1561 nuremberg"],
					"tier": "rare",
					"fact": "A famous 1561 woodcut broadsheet described spheres, crosses, and tubes appearing over Nuremberg at sunrise—modern meteorologists suggest an elaborate sun dog.",
					"source": "https://en.wikipedia.org/wiki/1561_celestial_phenomenon_over_Nuremberg"
				},
				{
					"text": "Lonnie Zamora incident",
					"aliases": ["socorro ufo", "lonnie zamora"],
					"tier": "rare",
					"fact": "In 1964, a New Mexico police officer reported seeing an egg-shaped craft take off with blue flames from an arroyo, leaving scorched brush behind.",
					"source": "https://en.wikipedia.org/wiki/Lonnie_Zamora_incident"
				},
				{
					"text": "Pascagoula Abduction",
					"aliases": ["pascagoula"],
					"tier": "rare",
					"fact": "In 1973, two Mississippi shipyard workers went straight to the sheriff claiming wrinkled robot-like beings pulled them aboard a hovering craft while fishing.",
					"source": "https://en.wikipedia.org/wiki/Pascagoula_Abduction"
				},
				{
					"text": "McMinnville UFO photographs",
					"aliases": ["trent photos", "mcminnville"],
					"tier": "rare",
					"fact": "Two crisp 1950 Oregon farm photos of a metallic disc became iconic UFO evidence, though photo analysts later found evidence of a suspended small model.",
					"source": "https://en.wikipedia.org/wiki/McMinnville_UFO_photographs"
				},
				{
					"text": "Mantell UFO incident",
					"aliases": ["thomas mantell", "mantell"],
					"tier": "deep",
					"fact": "In 1948, Kentucky Air National Guard pilot Thomas Mantell crashed while climbing after a bright object later identified as a secret Skyhook research balloon.",
					"source": "https://en.wikipedia.org/wiki/Mantell_UFO_incident"
				},
				{
					"text": "Tehran UFO incident",
					"aliases": ["1976 tehran ufo", "iran ufo"],
					"tier": "deep",
					"fact": "In September 1976, two Iranian F-4 Phantom jets scrambled over Tehran experienced temporary weapons and radio failures near a bright aerial object.",
					"source": "https://en.wikipedia.org/wiki/1976_Tehran_UFO_incident"
				},
				{
					"text": "Frederick Valentich disappearance",
					"aliases": ["valentich"],
					"tier": "deep",
					"fact": "In 1978, a 20-year-old Australian pilot radioed Melbourne traffic control that a green-lit object was orbiting above him moments before his plane vanished.",
					"source": "https://en.wikipedia.org/wiki/Disappearance_of_Frederick_Valentich"
				},
				{
					"text": "Calvine UFO photograph",
					"aliases": ["calvine", "calvine ufo"],
					"tier": "deep",
					"fact": "Taken by two Scottish hikers in 1990 showing a diamond-shaped object beside a Harrier jet, the lost photo resurfaced in 2022 after 32 years.",
					"source": "https://en.wikipedia.org/wiki/Calvine_UFO_photograph"
				},
				{
					"text": "Maury Island incident",
					"aliases": ["maury island"],
					"tier": "deep",
					"fact": "Days before Roswell in June 1947, harbor patrolman Harold Dahl reported six donut-shaped craft dropping hot slag onto his boat in Puget Sound.",
					"source": "https://en.wikipedia.org/wiki/Maury_Island_incident"
				},
				{
					"text": "Hessdalen lights",
					"aliases": ["hessdalen"],
					"tier": "deep",
					"fact": "Unexplained luminous flashes repeatedly observed in a rural Norwegian valley since 1981 have been studied continuously by an automated university observatory.",
					"source": "https://en.wikipedia.org/wiki/Hessdalen_lights"
				},
				{
					"text": "Aurora, Texas UFO incident",
					"aliases": ["aurora texas", "1897 aurora"],
					"tier": "deep",
					"fact": "An 1897 newspaper column claimed a mystery airship crashed into a Texas windmill and locals buried its pilot; historians treat it as a frontier tall tale.",
					"source": "https://en.wikipedia.org/wiki/Aurora,_Texas,_UFO_incident"
				}
			]
		},
		{
			"id": "urban-legends",
			"prompt": "Name a famous urban legend",
			"category": "Folklore & Cryptids",
			"answers": [
				{
					"text": "Bloody Mary",
					"aliases": ["bloody mary mirror"],
					"tier": "common",
					"fact": "A classic slumber-party dare claims chanting Bloody Mary into a dark bathroom mirror summons a spirit—psychologists trace illusions to the Troxler effect.",
					"source": "https://en.wikipedia.org/wiki/Bloody_Mary_(folklore)"
				},
				{
					"text": "Alligators in the New York sewers",
					"aliases": ["sewer alligators", "alligators in sewers"],
					"keywords": [["alligator", "sewer"]],
					"tier": "common",
					"fact": "A 1935 New York Times report of a single alligator pulled from a Harlem storm drain grew into an enduring myth of breeding sewer gators.",
					"source": "https://en.wikipedia.org/wiki/Sewer_alligator"
				},
				{
					"text": "Slender Man",
					"aliases": ["slenderman"],
					"tier": "common",
					"fact": "Created by Eric Knudsen for a 2009 Something Awful Photoshop contest, the faceless suited figure became the internet's most famous modern myth.",
					"source": "https://en.wikipedia.org/wiki/Slender_Man"
				},
				{
					"text": "The Hook",
					"aliases": ["hook man", "hook on the car door"],
					"keywords": [["hook", "door"], ["hook", "man"]],
					"tier": "common",
					"fact": "Circulating since the 1950s, the campfire story ends with a couple fleeing lovers' lane only to find a bloody hook dangling from the car door.",
					"source": "https://en.wikipedia.org/wiki/The_Hook"
				},
				{
					"text": "The Babysitter and the Man Upstairs",
					"aliases": ["call is coming from inside the house", "babysitter"],
					"keywords": [["inside", "house"], ["babysitter"]],
					"tier": "common",
					"fact": "The 1960s cautionary tale of a prank caller traced to the upstairs extension directly inspired the opening of When a Stranger Calls.",
					"source": "https://en.wikipedia.org/wiki/The_Babysitter_and_the_Man_Upstairs"
				},
				{
					"text": "Vanishing Hitchhiker",
					"aliases": ["phantom hitchhiker"],
					"keywords": [["hitchhiker"]],
					"tier": "common",
					"fact": "Found in folklore worldwide, a driver gives a quiet passenger a ride home only to learn the person died years earlier on the same date.",
					"source": "https://en.wikipedia.org/wiki/Vanishing_hitchhiker"
				},
				{
					"text": "Walt Disney is cryogenically frozen",
					"aliases": ["frozen walt disney", "walt disney frozen"],
					"keywords": [["disney", "frozen"]],
					"tier": "common",
					"fact": "Despite decades of rumors that his head sits under Pirates of the Caribbean, Walt Disney was cremated in December 1966.",
					"source": "https://en.wikipedia.org/wiki/Walt_Disney"
				},
				{
					"text": "Pop Rocks and soda",
					"aliases": ["mikey pop rocks", "pop rocks"],
					"keywords": [["pop rocks"]],
					"tier": "uncommon",
					"fact": "A 1970s schoolyard rumor claimed Life cereal's Mikey died after mixing Pop Rocks and soda; the actor John Gilchrist grew up fine.",
					"source": "https://en.wikipedia.org/wiki/Pop_Rocks"
				},
				{
					"text": "Paul is dead",
					"aliases": ["paul mccartney is dead"],
					"keywords": [["paul", "dead"]],
					"tier": "uncommon",
					"fact": "In 1969, fans combed Abbey Road's cover and played Beatles records backward searching for clues that Paul McCartney had been replaced by a lookalike.",
					"source": "https://en.wikipedia.org/wiki/Paul_is_dead"
				},
				{
					"text": "Razor blades in Halloween candy",
					"aliases": ["poisoned halloween candy", "halloween candy"],
					"keywords": [["halloween", "candy"], ["razor", "candy"]],
					"tier": "uncommon",
					"fact": "Sociologist Joel Best's multi-decade research found zero verified cases of strangers randomly poisoning children with trick-or-treat candy.",
					"source": "https://en.wikipedia.org/wiki/Poisoned_candy_myths"
				},
				{
					"text": "Kidney heist in an ice bathtub",
					"aliases": ["stolen kidney", "ice bathtub"],
					"keywords": [["kidney"]],
					"tier": "uncommon",
					"fact": "A 1990s email forward warned travelers of waking up in a hotel bathtub packed with ice missing a kidney; police have never confirmed a real case.",
					"source": "https://en.wikipedia.org/wiki/Organ_theft"
				},
				{
					"text": "Black-eyed children",
					"aliases": ["black eyed kids"],
					"keywords": [["black", "eyed"]],
					"tier": "uncommon",
					"fact": "Originating in a 1996 Usenet post by journalist Brian Bethel, the internet legend describes pale children with pitch-black eyes asking to enter cars or homes.",
					"source": "https://en.wikipedia.org/wiki/Black-eyed_children"
				},
				{
					"text": "Polybius arcade cabinet",
					"aliases": ["polybius"],
					"tier": "uncommon",
					"fact": "Internet lore describes a mysterious 1981 Portland arcade game visited by men in black that caused amnesia, though no cabinet has ever surfaced.",
					"source": "https://en.wikipedia.org/wiki/Polybius_(urban_legend)"
				},
				{
					"text": "The Backrooms",
					"aliases": ["backrooms"],
					"tier": "uncommon",
					"fact": "Born from a 2019 4chan post showing an empty, damp, yellow-carpeted office room, the liminal-space myth spawned thousands of levels and a feature film.",
					"source": "https://en.wikipedia.org/wiki/The_Backrooms"
				},
				{
					"text": "Kuchisake-onna",
					"aliases": ["slit mouthed woman"],
					"tier": "uncommon",
					"fact": "A famous Japanese urban legend from 1979 about a masked woman asking pedestrians if she is pretty caused real school patrols across Japan.",
					"source": "https://en.wikipedia.org/wiki/Kuchisake-onna"
				},
				{
					"text": "La Llorona",
					"aliases": ["weeping woman"],
					"tier": "uncommon",
					"fact": "A centuries-old Latin American folklore figure said to weep near rivers and creeks at night searching for her lost children.",
					"source": "https://en.wikipedia.org/wiki/La_Llorona"
				},
				{
					"text": "Fan death in South Korea",
					"aliases": ["fan death"],
					"keywords": [["fan", "death"]],
					"tier": "rare",
					"fact": "A persistent myth in South Korea warned that sleeping in a closed room with an electric fan running could suffocate you, prompting built-in fan timers.",
					"source": "https://en.wikipedia.org/wiki/Fan_death"
				},
				{
					"text": "Killer in the backseat",
					"aliases": ["high beams killer", "backseat killer"],
					"keywords": [["backseat"]],
					"tier": "rare",
					"fact": "A recurring motorist tale where a tailgating truck keeps flashing its high beams—not to threaten the driver, but to stop an intruder hiding behind the seat.",
					"source": "https://en.wikipedia.org/wiki/Killer_in_the_backseat"
				},
				{
					"text": "Spider eggs in bubble gum",
					"aliases": ["bubble yum spider eggs", "spider eggs gum"],
					"keywords": [["spider", "gum"]],
					"tier": "rare",
					"fact": "In 1977, rumors that Bubble Yum's softness came from spider eggs forced Life Savers to buy full-page newspaper ads debunking it.",
					"source": "https://en.wikipedia.org/wiki/Bubble_Yum"
				},
				{
					"text": "Mrs. Fields $250 cookie recipe",
					"aliases": ["neiman marcus cookie recipe", "250 cookie recipe"],
					"keywords": [["cookie", "recipe"]],
					"tier": "rare",
					"fact": "For decades, chain emails circulated a revenge story about a diner charged $250 for a department store's chocolate chip cookie recipe.",
					"source": "https://en.wikipedia.org/wiki/Neiman_Marcus"
				},
				{
					"text": "Staircases in the woods",
					"aliases": ["stairs in the woods"],
					"keywords": [["stair", "wood"]],
					"tier": "rare",
					"fact": "A 2015 Reddit NoSleep fiction series by a supposed search-and-rescue officer convinced many readers that mysterious freestanding staircases lurk in national forests.",
					"source": "https://en.wikipedia.org/wiki/Creepypasta"
				},
				{
					"text": "Atari E.T. landfill",
					"aliases": ["et landfill", "atari burial"],
					"keywords": [["atari", "landfill"], ["et", "landfill"]],
					"tier": "rare",
					"fact": "Dismissed for 30 years as a gaming urban legend, a 2014 New Mexico excavation actually dug up hundreds of buried Atari E.T. cartridges.",
					"source": "https://en.wikipedia.org/wiki/Atari_video_game_burial"
				},
				{
					"text": "Elvis is still alive",
					"aliases": ["elvis sightings", "elvis alive"],
					"keywords": [["elvis", "alive"]],
					"tier": "rare",
					"fact": "Shortly after Elvis Presley died in 1977, tabloid sightings in Kalamazoo supermarkets turned his survival into a staple of American folklore.",
					"source": "https://en.wikipedia.org/wiki/Elvis_sightings"
				},
				{
					"text": "Clown statue in the living room",
					"aliases": ["clown statue"],
					"keywords": [["clown", "statue"]],
					"tier": "rare",
					"fact": "A classic babysitter legend where a creeped-out sitter asks to cover a lifelike clown statue—only for the parents to say they do not own one.",
					"source": "https://en.wikipedia.org/wiki/Urban_legend"
				},
				{
					"text": "Hanako-san",
					"aliases": ["toilet hanako"],
					"tier": "rare",
					"fact": "A Japanese school legend says knocking three times on the third stall of the third-floor restroom summons the ghost of a girl in a red skirt.",
					"source": "https://en.wikipedia.org/wiki/Hanako-san"
				},
				{
					"text": "Well to Hell",
					"aliases": ["siberian hell sounds", "kola borehole hell"],
					"keywords": [["well to hell"]],
					"tier": "deep",
					"fact": "A 1989 tabloid hoax claimed Soviet drillers at the real 7.5-mile Kola Superdeep Borehole lowered a microphone and recorded sounds of the underworld.",
					"source": "https://en.wikipedia.org/wiki/Well_to_Hell"
				},
				{
					"text": "Bunnyman Bridge",
					"aliases": ["bunny man"],
					"keywords": [["bunnyman"], ["bunny man"]],
					"tier": "deep",
					"fact": "Inspired by two real 1970 police reports in Fairfax County, Virginia, of a man in a rabbit suit brandishing a hatchet, folklore shifted the legend to a concrete overpass.",
					"source": "https://en.wikipedia.org/wiki/Bunny_Man"
				},
				{
					"text": "Green Children of Woolpit",
					"aliases": ["green children"],
					"keywords": [["green", "children"]],
					"tier": "deep",
					"fact": "Twelfth-century English chroniclers recorded two green-skinned siblings emerging from a Suffolk wolf pit speaking an unknown tongue and eating only raw beans.",
					"source": "https://en.wikipedia.org/wiki/Green_children_of_Woolpit"
				},
				{
					"text": "Man from Taured",
					"aliases": ["taured"],
					"keywords": [["taured"]],
					"tier": "deep",
					"fact": "Internet lore of a parallel-universe traveler arriving at Tokyo's Haneda Airport in 1954 traces back to a real 1959 passport fraudster named John Zegrus.",
					"source": "https://en.wikipedia.org/wiki/John_Zegrus"
				},
				{
					"text": "Russian Sleep Experiment",
					"aliases": ["sleep experiment"],
					"keywords": [["sleep", "experiment"]],
					"tier": "deep",
					"fact": "One of the internet's earliest viral creepypastas (2010), telling a fictional 1940s Soviet tale of test subjects kept awake with gas.",
					"source": "https://en.wikipedia.org/wiki/Russian_Sleep_Experiment"
				},
				{
					"text": "Subliminal messages in movie theaters",
					"aliases": ["eat popcorn subliminal", "james vicary"],
					"keywords": [["subliminal", "popcorn"]],
					"tier": "deep",
					"fact": "Market researcher James Vicary claimed in 1957 that flashing invisible Drink Coca-Cola frames boosted concession sales, before admitting in 1962 he faked the data.",
					"source": "https://en.wikipedia.org/wiki/Subliminal_stimuli"
				},
				{
					"text": "The Choking Doberman",
					"aliases": ["choking doberman"],
					"keywords": [["doberman"]],
					"tier": "deep",
					"fact": "Documented by folklorist Jan Harold Brunvand in 1984, the tale involves a pet dog choking on a burglar's fingers left behind inside a home.",
					"source": "https://en.wikipedia.org/wiki/The_Choking_Doberman"
				}
			]
		},
		{
			"id": "lost-treasures",
			"prompt": "Name a famous lost treasure",
			"category": "Lost & Hidden",
			"answers": [
				{
					"text": "El Dorado",
					"aliases": ["city of gold"],
					"tier": "common",
					"fact": "Originally a Muisca ritual in Colombia where a newly crowned chief covered himself in gold dust—not a literal city of gold.",
					"source": "https://en.wikipedia.org/wiki/El_Dorado"
				},
				{
					"text": "Ark of the Covenant",
					"aliases": ["the ark"],
					"tier": "common",
					"fact": "The gold-covered biblical chest vanished from historical records around the 586 BCE Babylonian destruction of Jerusalem.",
					"source": "https://en.wikipedia.org/wiki/Ark_of_the_Covenant"
				},
				{
					"text": "Oak Island Money Pit",
					"aliases": ["oak island", "money pit"],
					"tier": "common",
					"fact": "Since 1795, treasure hunters—including young Franklin D. Roosevelt—have excavated a Nova Scotia island searching for a rumored booby-trapped pirate vault.",
					"source": "https://en.wikipedia.org/wiki/Oak_Island_mystery"
				},
				{
					"text": "Holy Grail",
					"aliases": ["the grail"],
					"tier": "common",
					"fact": "First introduced in 12th-century Arthurian romances by Chrétien de Troyes, the legendary cup has inspired centuries of quests and pop culture.",
					"source": "https://en.wikipedia.org/wiki/Holy_Grail"
				},
				{
					"text": "Amber Room",
					"aliases": ["the amber room"],
					"tier": "common",
					"fact": "A dazzling chamber paneled in six tons of amber and gold leaf was dismantled by Nazi forces near Leningrad in 1941 and disappeared during WWII.",
					"source": "https://en.wikipedia.org/wiki/Amber_Room"
				},
				{
					"text": "Atlantis",
					"aliases": ["lost city of atlantis"],
					"tier": "common",
					"fact": "First described by Plato around 360 BCE as a philosophical allegory of hubris, generations of explorers have nonetheless searched oceans for its ruins.",
					"source": "https://en.wikipedia.org/wiki/Atlantis"
				},
				{
					"text": "Blackbeard's treasure",
					"aliases": ["blackbeard", "edward teach"],
					"tier": "common",
					"fact": "Pirate Edward Teach claimed only he and the devil knew where his loot lay, though archaeologists found mostly cannons and trade goods on his sunken flagship.",
					"source": "https://en.wikipedia.org/wiki/Blackbeard"
				},
				{
					"text": "Fabergé imperial eggs",
					"aliases": ["faberge eggs", "lost faberge eggs"],
					"tier": "uncommon",
					"fact": "Of the 50 jeweled imperial Easter eggs made for Russian czars, seven remain missing—one turned up at a Midwestern flea market in 2012 worth $33 million.",
					"source": "https://en.wikipedia.org/wiki/Faberg%C3%A9_egg"
				},
				{
					"text": "Fenn treasure",
					"aliases": ["forrest fenn", "forrest fenn treasure"],
					"tier": "uncommon",
					"fact": "Art dealer Forrest Fenn hid a bronze chest of gold in the Rocky Mountains in 2010 with a 24-line poem clue; a medical student found it in Wyoming in 2020.",
					"source": "https://en.wikipedia.org/wiki/Fenn_treasure"
				},
				{
					"text": "Lost Dutchman's Gold Mine",
					"aliases": ["lost dutchman", "superstition mountains"],
					"tier": "uncommon",
					"fact": "Legend places a fabulously rich gold vein in Arizona's Superstition Mountains, attracting thousands of prospectors since the 1890s.",
					"source": "https://en.wikipedia.org/wiki/Lost_Dutchman%27s_Gold_Mine"
				},
				{
					"text": "Knights Templar treasure",
					"aliases": ["templar treasure"],
					"tier": "uncommon",
					"fact": "When King Philip IV of France arrested the Templars in 1307 hoping to seize their banking wealth, their Paris vaults were reportedly found empty.",
					"source": "https://en.wikipedia.org/wiki/Knights_Templar"
				},
				{
					"text": "Yamashita's gold",
					"aliases": ["yamashita gold"],
					"tier": "uncommon",
					"fact": "Legends claim Japanese forces buried vast wartime loot in Philippine caves in 1945, though most historians doubt the giant secret hoards exist.",
					"source": "https://en.wikipedia.org/wiki/Yamashita%27s_gold"
				},
				{
					"text": "Nazi gold train",
					"aliases": ["walbrzych gold train", "gold train"],
					"tier": "uncommon",
					"fact": "In 2015, radar claims of a buried WWII armored train packed with gold sparked a treasure rush in Wałbrzych, Poland, before digs found only dirt and rocks.",
					"source": "https://en.wikipedia.org/wiki/Nazi_gold_train"
				},
				{
					"text": "Confederate gold",
					"aliases": ["lost confederate gold"],
					"tier": "uncommon",
					"fact": "As Richmond fell in 1865, Confederate treasury reserves fled south by wagon and disappeared, inspiring treasure hunts from Georgia to Lake Michigan.",
					"source": "https://en.wikipedia.org/wiki/Confederate_gold"
				},
				{
					"text": "Treasure of Lima",
					"aliases": ["cocos island treasure", "lima treasure"],
					"tier": "uncommon",
					"fact": "In 1820, British captain William Thompson allegedly stole Spanish gold and a life-sized gold Virgin Mary from Peru and buried them on Cocos Island.",
					"source": "https://en.wikipedia.org/wiki/Treasure_of_Lima"
				},
				{
					"text": "King John's Crown Jewels",
					"aliases": ["king johns treasure", "the wash treasure"],
					"tier": "uncommon",
					"fact": "In October 1216, England's King John lost his baggage train—including royal regalia and gold—to rising tides while crossing the marshy Wash estuary.",
					"source": "https://en.wikipedia.org/wiki/John,_King_of_England"
				},
				{
					"text": "Beale ciphers",
					"aliases": ["beale treasure"],
					"tier": "rare",
					"fact": "An 1885 pamphlet offered three coded texts pointing to buried Virginia gold; only the second cipher (using the Declaration of Independence) has ever been cracked.",
					"source": "https://en.wikipedia.org/wiki/Beale_ciphers"
				},
				{
					"text": "Florentine Diamond",
					"aliases": ["austrian yellow diamond"],
					"tier": "rare",
					"fact": "A legendary 137-carat light-yellow Habsburg diamond disappeared from Austrian imperial custody in Switzerland after World War I.",
					"source": "https://en.wikipedia.org/wiki/Florentine_Diamond"
				},
				{
					"text": "San José galleon",
					"aliases": ["san jose", "holy grail of shipwrecks"],
					"tier": "rare",
					"fact": "Sunk by British warships off Colombia in 1708 carrying up to $20 billion in emeralds and gold, the wreck was located in 2015 and remains disputed.",
					"source": "https://en.wikipedia.org/wiki/Spanish_galleon_San_Jos%C3%A9"
				},
				{
					"text": "Copper Scroll treasure",
					"aliases": ["copper scroll"],
					"tier": "rare",
					"fact": "Found among the Dead Sea Scrolls in 1952, an engraved metal scroll lists 64 specific underground hiding places holding tons of gold and silver.",
					"source": "https://en.wikipedia.org/wiki/Copper_Scroll"
				},
				{
					"text": "Irish Crown Jewels",
					"aliases": ["dublin castle jewels"],
					"tier": "rare",
					"fact": "Jeweled regalia of the Order of St. Patrick were stolen from Dublin Castle in 1907 just days before King Edward VII's visit and never recovered.",
					"source": "https://en.wikipedia.org/wiki/Irish_Crown_Jewels"
				},
				{
					"text": "Captain Kidd's treasure",
					"aliases": ["captain kidd", "william kidd"],
					"tier": "rare",
					"fact": "Before his 1701 execution, Scottish privateer William Kidd buried a real chest on Gardiners Island, fueling centuries of hunts for a larger missing hoard.",
					"source": "https://en.wikipedia.org/wiki/William_Kidd"
				},
				{
					"text": "Peking Man fossils",
					"aliases": ["peking man"],
					"tier": "rare",
					"fact": "Priceless 750,000-year-old hominin fossils vanished in December 1941 while being evacuated from China by US Marines ahead of WWII.",
					"source": "https://en.wikipedia.org/wiki/Peking_Man"
				},
				{
					"text": "The Secret treasure hunt",
					"aliases": ["byron preiss", "the secret"],
					"tier": "rare",
					"fact": "In 1982, publisher Byron Preiss buried 12 ceramic casques across North America keyed to a puzzle book; only three have been found since his 2005 death.",
					"source": "https://en.wikipedia.org/wiki/The_Secret_(treasure_hunt)"
				},
				{
					"text": "Honjo Masamune sword",
					"aliases": ["honjo masamune", "masamune"],
					"tier": "rare",
					"fact": "Japan's most revered national-treasure katana was surrendered to US occupation police in December 1945 and has been missing ever since.",
					"source": "https://en.wikipedia.org/wiki/Masamune"
				},
				{
					"text": "La Buse's cryptogram",
					"aliases": ["olivier levasseur", "la buse"],
					"tier": "deep",
					"fact": "Before hanging in 1730, French pirate Olivier Levasseur tossed a 17-line coded necklace into the crowd shouting, Find my treasure, he who can understand it!",
					"source": "https://en.wikipedia.org/wiki/Olivier_Levasseur"
				},
				{
					"text": "Just Judges panel of the Ghent Altarpiece",
					"aliases": ["just judges", "ghent altarpiece"],
					"tier": "deep",
					"fact": "Stolen from a Belgian cathedral in 1934, the missing Van Eyck painting inspired cryptic ransom notes from a dying stockbroker and remains unfound.",
					"source": "https://en.wikipedia.org/wiki/Ghent_Altarpiece"
				},
				{
					"text": "Lake Guatavita gold",
					"aliases": ["guatavita"],
					"tier": "deep",
					"fact": "Spanish conquistadors and British syndicates spent centuries trying to drain this sacred Colombian crater lake to recover Muisca gold offerings.",
					"source": "https://en.wikipedia.org/wiki/Lake_Guatavita"
				},
				{
					"text": "Flor de la Mar",
					"aliases": ["flor do mar"],
					"tier": "deep",
					"fact": "A Portuguese carrack sank off Sumatra in 1511 reportedly loaded with the richest royal tribute ever looted from the Sultanate of Malacca.",
					"source": "https://en.wikipedia.org/wiki/Flor_de_la_Mar"
				},
				{
					"text": "Paititi",
					"aliases": ["lost city of paititi"],
					"tier": "deep",
					"fact": "A legendary lost Inca refuge east of the Andes where chroniclers claimed surviving nobles carried gold away from Spanish conquistadors.",
					"source": "https://en.wikipedia.org/wiki/Paititi"
				},
				{
					"text": "Awa Maru treasure",
					"aliases": ["awa maru"],
					"tier": "deep",
					"fact": "Torpedoed by a US submarine in 1945 despite safe-passage guarantees, the Japanese liner spawned legends of billions in gold and platinum aboard.",
					"source": "https://en.wikipedia.org/wiki/MV_Awa_Maru_(1942)"
				},
				{
					"text": "Menorah of the Second Temple",
					"aliases": [
						"menorah of the second temple",
						"jerusalem temple treasure",
						"second temple menorah",
						"solomon temple treasure",
						"temple menorah"
					],
					"tier": "deep",
					"fact": "Looted from Jerusalem by Rome in 70 CE and later seized by Vandals in 455 CE, the golden Temple Menorah vanished from history in the 6th century.",
					"source": "https://en.wikipedia.org/wiki/Menorah_(Temple)"
				}
			]
		},
		{
			"id": "weird-wars",
			"prompt": "Name a weird, bizarre, or unusually short war",
			"category": "Strange History",
			"answers": [
				{
					"text": "Emu War",
					"aliases": ["great emu war", "australian emu war"],
					"tier": "common",
					"fact": "In 1932, Australia deployed soldiers with Lewis machine guns against 20,000 crop-eating emus in Western Australia—and the fast-running birds largely won.",
					"source": "https://en.wikipedia.org/wiki/Emu_War"
				},
				{
					"text": "Anglo-Zanzibar War",
					"aliases": [
						"38 minute war",
						"shortest war",
						"zanzibar war"
					],
					"tier": "common",
					"fact": "Fought on August 27, 1896, between Britain and Zanzibar, it lasted between 38 and 45 minutes, making it the shortest recorded war in history.",
					"source": "https://en.wikipedia.org/wiki/Anglo-Zanzibar_War"
				},
				{
					"text": "Pig War",
					"aliases": ["san juan pig war"],
					"tier": "common",
					"fact": "In 1859, the United States and Britain nearly went to war in the Pacific Northwest after an American farmer shot a British-owned pig eating his potatoes.",
					"source": "https://en.wikipedia.org/wiki/Pig_War_(1859)"
				},
				{
					"text": "Football War",
					"aliases": ["soccer war", "100 hours war"],
					"tier": "common",
					"fact": "In 1969, simmering tensions between El Salvador and Honduras erupted into a four-day war right after heated World Cup qualifying matches.",
					"source": "https://en.wikipedia.org/wiki/Football_War"
				},
				{
					"text": "War of the Bucket",
					"aliases": ["bucket war"],
					"tier": "common",
					"fact": "In 1325, Italian city-states Modena and Bologna fought a major battle; victorious Modenese soldiers took a wooden well bucket as a trophy that they still display.",
					"source": "https://en.wikipedia.org/wiki/War_of_the_Bucket"
				},
				{
					"text": "Whiskey War",
					"aliases": ["hans island", "whisky war"],
					"tier": "common",
					"fact": "For nearly 50 years, Canada and Denmark politely contested tiny Arctic Hans Island by taking turns planting flags and leaving bottles of rye or schnapps.",
					"source": "https://en.wikipedia.org/wiki/Whisky_War"
				},
				{
					"text": "Cod Wars",
					"aliases": ["iceland cod wars"],
					"tier": "common",
					"fact": "Between 1958 and 1976, Iceland and the UK clashed at sea over North Atlantic fishing rights, with Icelandic patrol boats cutting British trawler nets.",
					"source": "https://en.wikipedia.org/wiki/Cod_Wars"
				},
				{
					"text": "Pastry War",
					"aliases": ["first french intervention in mexico"],
					"tier": "uncommon",
					"fact": "In 1838, France blockaded Mexico partly over unpaid compensation claims—including a French pastry chef demanding 60,000 pesos for his looted bakery.",
					"source": "https://en.wikipedia.org/wiki/Pastry_War"
				},
				{
					"text": "War of Jenkins' Ear",
					"aliases": ["jenkins ear"],
					"tier": "uncommon",
					"fact": "Named after British sea captain Robert Jenkins, who presented his severed pickled ear to Parliament to spark a 1739 colonial war with Spain.",
					"source": "https://en.wikipedia.org/wiki/War_of_Jenkins%27_Ear"
				},
				{
					"text": "Three Hundred and Thirty Five Years' War",
					"aliases": ["335 years war", "isles of scilly war"],
					"tier": "uncommon",
					"fact": "The Netherlands and the Isles of Scilly were technically at war from 1651 to 1986 without a single shot fired because everyone forgot to sign peace.",
					"source": "https://en.wikipedia.org/wiki/Three_Hundred_and_Thirty_Five_Years%27_War"
				},
				{
					"text": "Toledo War",
					"aliases": ["michigan ohio war"],
					"tier": "uncommon",
					"fact": "In 1835, Ohio and Michigan militias mobilized over the Toledo Strip; the only casualty was a non-fatal stab wound, and Michigan got the Upper Peninsula instead.",
					"source": "https://en.wikipedia.org/wiki/Toledo_War"
				},
				{
					"text": "War of the Stray Dog",
					"aliases": ["petrich incident", "stray dog war"],
					"tier": "uncommon",
					"fact": "In 1925, Greece briefly invaded Bulgaria after a Greek soldier chased his runaway dog across the border and was shot by a sentry.",
					"source": "https://en.wikipedia.org/wiki/Incident_at_Petrich"
				},
				{
					"text": "Cola Wars",
					"aliases": ["coke vs pepsi"],
					"tier": "uncommon",
					"fact": "Not a shooting war, yet the 1980s marketing battle between Coca-Cola and PepsiCo sparked New Coke, blind taste tests, and global pop-star bidding wars.",
					"source": "https://en.wikipedia.org/wiki/Cola_wars"
				},
				{
					"text": "Lobster War",
					"aliases": ["brazil france lobster war"],
					"tier": "uncommon",
					"fact": "In the early 1960s, Brazil and France dispatched warships while debating whether spiny lobsters swim like fish or crawl on the continental shelf like crabs.",
					"source": "https://en.wikipedia.org/wiki/Lobster_War"
				},
				{
					"text": "Four Pests campaign",
					"aliases": ["sparrow war", "great sparrow campaign"],
					"tier": "uncommon",
					"fact": "In 1958, Mao Zedong ordered citizens to wipe out sparrows by banging pots until the birds fell exhausted—unleashing devastating locust swarms.",
					"source": "https://en.wikipedia.org/wiki/Four_Pests_campaign"
				},
				{
					"text": "Aroostook War",
					"aliases": ["pork and beans war"],
					"tier": "uncommon",
					"fact": "An 1838–1839 bloodless border standoff between Maine lumberjacks and New Brunswick over timberlands that ended via diplomacy without combat.",
					"source": "https://en.wikipedia.org/wiki/Aroostook_War"
				},
				{
					"text": "Kettle War",
					"aliases": ["marmite war"],
					"tier": "rare",
					"fact": "In 1784, a confrontation between the Dutch Republic and the Holy Roman Empire ended after a single cannonball struck a soup kettle on deck.",
					"source": "https://en.wikipedia.org/wiki/Kettle_War"
				},
				{
					"text": "Battle of Karánsebes",
					"aliases": ["karansebes"],
					"tier": "rare",
					"fact": "In 1788, Austrian troops reportedly mistook their own drunken comrades shouting Halt! for advancing Ottomans and fought a chaotic friendly-fire battle.",
					"source": "https://en.wikipedia.org/wiki/Battle_of_Kar%C3%A1nsebes"
				},
				{
					"text": "Honey War",
					"aliases": ["missouri iowa war"],
					"tier": "rare",
					"fact": "In 1839, Missouri and Iowa militias marched to their disputed border after a tax collector chopped down three bee trees to harvest honey as payment.",
					"source": "https://en.wikipedia.org/wiki/Honey_War"
				},
				{
					"text": "Turbot War",
					"aliases": ["canada spain fish war"],
					"tier": "rare",
					"fact": "In 1995, Canada fired warning shots and boarded a Spanish fishing trawler in international waters over Greenland halibut stocks.",
					"source": "https://en.wikipedia.org/wiki/Turbot_War"
				},
				{
					"text": "Toyota War",
					"aliases": ["chad libya toyota war"],
					"tier": "rare",
					"fact": "Named for the fast Toyota Hilux and Land Cruiser pickup trucks Chadian forces mounted with missiles to defeat heavily armored Libyan tanks in 1987.",
					"source": "https://en.wikipedia.org/wiki/Toyota_War"
				},
				{
					"text": "War of the Golden Stool",
					"aliases": ["golden stool"],
					"tier": "rare",
					"fact": "Sparked in 1900 when a British governor demanded to sit on the Ashanti Empire's sacred Golden Stool, which not even the Ashanti king could sit on.",
					"source": "https://en.wikipedia.org/wiki/War_of_the_Golden_Stool"
				},
				{
					"text": "Potato War",
					"aliases": ["war of the bavarian succession"],
					"tier": "rare",
					"fact": "During the 1778–1779 Bavarian Succession conflict, Prussian and Austrian armies fought almost no battles and spent months digging up local potatoes for food.",
					"source": "https://en.wikipedia.org/wiki/War_of_the_Bavarian_Succession"
				},
				{
					"text": "Balkan War of the Cow",
					"aliases": ["war of the cow"],
					"tier": "rare",
					"fact": "In 1275, a peasant stealing a single cow in medieval Belgium escalated into a three-year feudal war that burned dozens of villages.",
					"source": "https://en.wikipedia.org/wiki/War_of_the_Cow"
				},
				{
					"text": "Red River Bridge War",
					"aliases": ["texas oklahoma bridge war"],
					"tier": "rare",
					"fact": "In 1931, Oklahoma's governor called out the National Guard with rifles to tear down Texas barricades blocking a newly built free bridge.",
					"source": "https://en.wikipedia.org/wiki/Red_River_Bridge_War"
				},
				{
					"text": "Liechtenstein's 1866 Army",
					"aliases": [
						"liechtenstein army",
						"liechtenstein 80 soldiers",
						"liechtenstein 81",
						"80 soldiers 81"
					],
					"tier": "deep",
					"fact": "In 1866, tiny Liechtenstein sent 80 soldiers to guard an Alpine pass in the Austro-Prussian War and famously returned with 81 after making an Italian friend.",
					"source": "https://en.wikipedia.org/wiki/History_of_Liechtenstein"
				},
				{
					"text": "Battle of May Island",
					"aliases": ["may island"],
					"tier": "deep",
					"fact": "In January 1918, a secret Royal Navy nighttime exercise off Scotland turned into a chain-reaction submarine collision with zero enemy ships present.",
					"source": "https://en.wikipedia.org/wiki/Battle_of_May_Island"
				},
				{
					"text": "War of the Whiskers",
					"aliases": ["beard war"],
					"tier": "deep",
					"fact": "According to legend, when France's King Louis VII shaved his beard in 1152, Eleanor of Aquitaine's annulment and remarriage helped ignite centuries of Anglo-French rivalry.",
					"source": "https://en.wikipedia.org/wiki/Eleanor_of_Aquitaine"
				},
				{
					"text": "Battle of Castle Itter",
					"aliases": ["castle itter"],
					"tier": "deep",
					"fact": "Five days after Hitler's death in May 1945, US soldiers, defected German Wehrmacht troops, and French VIP prisoners fought side-by-side to defend an Austrian castle.",
					"source": "https://en.wikipedia.org/wiki/Battle_of_Castle_Itter"
				},
				{
					"text": "Operation Cottage",
					"aliases": ["kiska invasion"],
					"tier": "deep",
					"fact": "In August 1943, 34,000 Allied troops stormed Kiska Island in Alaska—only to discover Japanese forces had quietly evacuated weeks earlier.",
					"source": "https://en.wikipedia.org/wiki/Operation_Cottage"
				},
				{
					"text": "Battle of Palmito Ranch",
					"aliases": ["palmito ranch"],
					"tier": "deep",
					"fact": "The final land battle of the American Civil War was fought in Texas in May 1865—more than a month after Robert E. Lee had surrendered at Appomattox.",
					"source": "https://en.wikipedia.org/wiki/Battle_of_Palmito_Ranch"
				},
				{
					"text": "Chincha Islands War",
					"aliases": [
						"guano war",
						"chincha islands war",
						"chincha war"
					],
					"tier": "deep",
					"fact": "In 1864, Spain seized Peru's Chincha Islands—sparking a South American war fought largely over giant mounds of valuable seabird guano fertilizer.",
					"source": "https://en.wikipedia.org/wiki/Chincha_Islands_War"
				}
			]
		},
		{
			"id": "famous-rivalries",
			"prompt": "Name a famous rivalry",
			"category": "Feuds & Rivalries",
			"answers": [
				{
					"text": "Thomas Edison vs. Nikola Tesla",
					"aliases": [
						"edison vs tesla",
						"war of the currents",
						"edison and tesla"
					],
					"keywords": [["edison", "tesla"], ["war of the currents"]],
					"tier": "common",
					"fact": "The 1880s War of the Currents pitted Edison's direct current against Tesla and Westinghouse's alternating current, which ultimately powered the modern grid.",
					"source": "https://en.wikipedia.org/wiki/War_of_the_currents"
				},
				{
					"text": "Coca-Cola vs. Pepsi",
					"aliases": [
						"coke vs pepsi",
						"coke and pepsi",
						"cola wars"
					],
					"keywords": [["coke", "pepsi"], ["coca", "pepsi"]],
					"tier": "common",
					"fact": "Pepsi's 1975 Pepsi Challenge blind taste tests shook Coca-Cola so badly that Coke briefly replaced its 99-year-old formula with New Coke.",
					"source": "https://en.wikipedia.org/wiki/Cola_wars"
				},
				{
					"text": "Alexander Hamilton vs. Aaron Burr",
					"aliases": ["hamilton vs burr", "burr and hamilton"],
					"keywords": [["hamilton", "burr"]],
					"tier": "common",
					"fact": "Years of political feuding between the Treasury Secretary and sitting Vice President ended in an 1804 Weehawken pistol duel that killed Hamilton.",
					"source": "https://en.wikipedia.org/wiki/Burr%E2%80%93Hamilton_duel"
				},
				{
					"text": "Apple vs. Microsoft",
					"aliases": [
						"steve jobs vs bill gates",
						"jobs vs gates",
						"mac vs pc"
					],
					"keywords": [["apple", "microsoft"], ["jobs", "gates"]],
					"tier": "common",
					"fact": "After decades of competing over personal computers, Bill Gates stunned Macworld in 1997 by investing $150 million to help save a struggling Apple.",
					"source": "https://en.wikipedia.org/wiki/Steve_Jobs"
				},
				{
					"text": "New York Yankees vs. Boston Red Sox",
					"aliases": ["yankees vs red sox", "red sox vs yankees"],
					"keywords": [["yankees", "red sox"]],
					"tier": "common",
					"fact": "Triggered when Boston sold Babe Ruth to New York in 1919, the Curse of the Bambino lasted 86 years until Boston's 2004 comeback.",
					"source": "https://en.wikipedia.org/wiki/Yankees%E2%80%93Red_Sox_rivalry"
				},
				{
					"text": "Muhammad Ali vs. Joe Frazier",
					"aliases": ["ali vs frazier", "thrilla in manila"],
					"keywords": [["ali", "frazier"]],
					"tier": "common",
					"fact": "Their three heavyweight title bouts—ending with 1975's brutal Thrilla in Manila—are widely regarded as the greatest trilogy in boxing history.",
					"source": "https://en.wikipedia.org/wiki/Muhammad_Ali_vs._Joe_Frazier"
				},
				{
					"text": "Magic Johnson vs. Larry Bird",
					"aliases": ["magic vs bird", "lakers vs celtics"],
					"keywords": [["magic", "bird"], ["lakers", "celtics"]],
					"tier": "common",
					"fact": "Starting with the 1979 NCAA title game, their Lakers-Celtics rivalry revitalized the NBA before the two legends became close friends.",
					"source": "https://en.wikipedia.org/wiki/Bird%E2%80%93Magic_rivalry"
				},
				{
					"text": "Adidas vs. Puma",
					"aliases": ["dassler brothers", "adi vs rudi dassler"],
					"keywords": [["adidas", "puma"], ["dassler"]],
					"tier": "uncommon",
					"fact": "Brothers Adolf and Rudolf Dassler split their German shoe factory in 1948, dividing their hometown of Herzogenaurach so deeply that rivals wouldn't even intermarry.",
					"source": "https://en.wikipedia.org/wiki/Adolf_Dassler"
				},
				{
					"text": "Ford vs. Ferrari",
					"aliases": ["henry ford ii vs enzo ferrari"],
					"keywords": [["ford", "ferrari"]],
					"tier": "uncommon",
					"fact": "After Enzo Ferrari walked away from a 1963 buyout deal, Henry Ford II built the GT40 specifically to crush Ferrari at Le Mans.",
					"source": "https://en.wikipedia.org/wiki/Ford_GT40"
				},
				{
					"text": "Tupac vs. Biggie",
					"aliases": ["east coast vs west coast", "tupac vs notorious big"],
					"keywords": [["tupac", "biggie"], ["east coast", "west coast"]],
					"tier": "uncommon",
					"fact": "Once close friends, Tupac Shakur and the Notorious B.I.G. became the symbols of 1990s hip-hop's tragic East Coast–West Coast feud.",
					"source": "https://en.wikipedia.org/wiki/East_Coast%E2%80%93West_Coast_hip_hop_rivalry"
				},
				{
					"text": "Tonya Harding vs. Nancy Kerrigan",
					"aliases": ["harding vs kerrigan", "nancy kerrigan"],
					"keywords": [["harding", "kerrigan"]],
					"tier": "uncommon",
					"fact": "Weeks before the 1994 Winter Olympics, an associate of Harding's ex-husband struck Kerrigan's knee, drawing one of the largest TV audiences in US history.",
					"source": "https://en.wikipedia.org/wiki/Assault_of_Nancy_Kerrigan"
				},
				{
					"text": "Hatfields and McCoys",
					"aliases": ["hatfield mccoy", "hatfields vs mccoys"],
					"keywords": [["hatfield", "mccoy"]],
					"tier": "uncommon",
					"fact": "A decades-long Appalachian family feud along the West Virginia–Kentucky border escalated over timber rights and a disputed hog in 1878.",
					"source": "https://en.wikipedia.org/wiki/Hatfield%E2%80%93McCoy_feud"
				},
				{
					"text": "Lionel Messi vs. Cristiano Ronaldo",
					"aliases": ["messi vs ronaldo"],
					"keywords": [["messi", "ronaldo"]],
					"tier": "uncommon",
					"fact": "Between 2008 and 2023, the two football icons combined to win 13 out of 15 Ballon d'Or awards while trading records in Spain.",
					"source": "https://en.wikipedia.org/wiki/Messi%E2%80%93Ronaldo_rivalry"
				},
				{
					"text": "Nintendo vs. Sega",
					"aliases": ["sega vs nintendo", "console wars"],
					"keywords": [["nintendo", "sega"], ["console wars"]],
					"tier": "uncommon",
					"fact": "Sega's Genesis does what Nintendon't ads sparked the 1990s console wars before Sega exited hardware and brought Sonic onto Nintendo systems.",
					"source": "https://en.wikipedia.org/wiki/Console_war"
				},
				{
					"text": "Kendrick Lamar vs. Drake",
					"aliases": ["drake vs kendrick", "not like us"],
					"keywords": [["kendrick", "drake"]],
					"tier": "uncommon",
					"fact": "A decade of subliminal jabs exploded in spring 2024 into rapid-fire diss tracks culminating in Kendrick Lamar's chart-topping Not Like Us.",
					"source": "https://en.wikipedia.org/wiki/Drake%E2%80%93Kendrick_Lamar_feud"
				},
				{
					"text": "Isaac Newton vs. Gottfried Leibniz",
					"aliases": ["newton vs leibniz", "calculus controversy"],
					"keywords": [["newton", "leibniz"]],
					"tier": "uncommon",
					"fact": "The two mathematical giants fought bitterly over who invented calculus first; historians now agree both developed it independently, though we use Leibniz's notation.",
					"source": "https://en.wikipedia.org/wiki/Leibniz%E2%80%93Newton_calculus_controversy"
				},
				{
					"text": "Bone Wars",
					"aliases": ["cope vs marsh", "othniel marsh vs edward cope"],
					"keywords": [["bone wars"], ["cope", "marsh"]],
					"tier": "rare",
					"fact": "In the late 1800s, rival paleontologists Edward Cope and Othniel Marsh dynamited fossil quarries and bribed crews while discovering over 130 dinosaur species.",
					"source": "https://en.wikipedia.org/wiki/Bone_Wars"
				},
				{
					"text": "Bette Davis vs. Joan Crawford",
					"aliases": ["davis vs crawford"],
					"keywords": [["davis", "crawford"]],
					"tier": "rare",
					"fact": "Hollywood's sharpest studio-era feud boiled over during filming of Whatever Happened to Baby Jane?, where Crawford reportedly wore heavy weights for a dragging scene.",
					"source": "https://en.wikipedia.org/wiki/Bette_Davis"
				},
				{
					"text": "Ferrari vs. Lamborghini",
					"aliases": ["enzo ferrari vs ferruccio lamborghini"],
					"keywords": [["ferrari", "lamborghini"]],
					"tier": "rare",
					"fact": "Tractor tycoon Ferruccio Lamborghini started building supercars in 1963 after Enzo Ferrari allegedly brushed off his complaints about a faulty Ferrari clutch.",
					"source": "https://en.wikipedia.org/wiki/Ferruccio_Lamborghini"
				},
				{
					"text": "Oasis vs. Blur",
					"aliases": ["battle of britpop", "blur vs oasis"],
					"keywords": [["oasis", "blur"], ["britpop"]],
					"tier": "rare",
					"fact": "In August 1995, the two British bands released singles on the exact same day in a chart showdown dubbed the Battle of Britpop.",
					"source": "https://en.wikipedia.org/wiki/The_Battle_of_Britpop"
				},
				{
					"text": "Ayrton Senna vs. Alain Prost",
					"aliases": ["senna vs prost"],
					"keywords": [["senna", "prost"]],
					"tier": "rare",
					"fact": "McLaren Formula One teammates whose fierce title battles in 1989 and 1990 both ended in high-speed collisions at Suzuka.",
					"source": "https://en.wikipedia.org/wiki/Prost%E2%80%93Senna_rivalry"
				},
				{
					"text": "Scott vs. Amundsen",
					"aliases": ["race to the south pole", "amundsen vs scott"],
					"keywords": [["scott", "amundsen"], ["south pole"]],
					"tier": "rare",
					"fact": "Roald Amundsen's dogsled team reached the South Pole 34 days ahead of Robert Falcon Scott's doomed British expedition in December 1911.",
					"source": "https://en.wikipedia.org/wiki/Amundsen%27s_South_Pole_expedition"
				},
				{
					"text": "W. K. Kellogg vs. C. W. Post",
					"aliases": ["kellogg vs post", "cereal wars"],
					"keywords": [["kellogg", "post"]],
					"tier": "rare",
					"fact": "C. W. Post stayed as a patient at the Kellogg brothers' Battle Creek sanitarium before launching his own rival cereal empire right down the road.",
					"source": "https://en.wikipedia.org/wiki/C._W._Post"
				},
				{
					"text": "VHS vs. Betamax",
					"aliases": ["betamax vs vhs"],
					"keywords": [["vhs", "betamax"]],
					"tier": "rare",
					"fact": "Although Sony's Betamax launched first with slightly sharper video in 1975, JVC's VHS won the home video war by fitting full movies on one tape.",
					"source": "https://en.wikipedia.org/wiki/Videotape_format_war"
				},
				{
					"text": "Garry Kasparov vs. Anatoly Karpov",
					"aliases": ["kasparov vs karpov"],
					"keywords": [["kasparov", "karpov"]],
					"tier": "rare",
					"fact": "Their 1984 World Chess Championship match was abruptly halted after five exhausting months and 48 games before Kasparov won the 1985 rematch.",
					"source": "https://en.wikipedia.org/wiki/Karpov%E2%80%93Kasparov_rivalry"
				},
				{
					"text": "Isaac Newton vs. Robert Hooke",
					"aliases": ["newton vs hooke"],
					"keywords": [["newton", "hooke"]],
					"tier": "deep",
					"fact": "Newton's famous line about standing on the shoulders of giants may have been a veiled dig at his bitter rival Robert Hooke, who was short.",
					"source": "https://en.wikipedia.org/wiki/Robert_Hooke"
				},
				{
					"text": "Elisha Gray vs. Alexander Graham Bell",
					"aliases": ["gray vs bell"],
					"keywords": [["gray", "bell"]],
					"tier": "deep",
					"fact": "Both inventors filed telephone paperwork at the US Patent Office on the exact same day—February 14, 1876—sparking years of bitter patent lawsuits.",
					"source": "https://en.wikipedia.org/wiki/Elisha_Gray_and_Alexander_Bell_telephone_controversy"
				},
				{
					"text": "Olivia de Havilland vs. Joan Fontaine",
					"aliases": ["de havilland vs fontaine"],
					"keywords": [["havilland", "fontaine"]],
					"tier": "deep",
					"fact": "The only siblings to both win Best Actress Oscars carried a lifelong feud from childhood; Fontaine quipped she won the Oscar first and might die first.",
					"source": "https://en.wikipedia.org/wiki/Olivia_de_Havilland"
				},
				{
					"text": "William Randolph Hearst vs. Joseph Pulitzer",
					"aliases": ["hearst vs pulitzer", "yellow journalism"],
					"keywords": [["hearst", "pulitzer"]],
					"tier": "deep",
					"fact": "Their 1890s New York newspaper circulation war over sensational headlines gave birth to the term yellow journalism.",
					"source": "https://en.wikipedia.org/wiki/Yellow_journalism"
				},
				{
					"text": "Mark Twain vs. Bret Harte",
					"aliases": ["twain vs harte"],
					"keywords": [["twain", "harte"]],
					"tier": "deep",
					"fact": "Once close California literary partners who co-wrote a play, their falling out left Twain spending decades firing witty insults at Harte in his autobiography.",
					"source": "https://en.wikipedia.org/wiki/Bret_Harte"
				},
				{
					"text": "David Sarnoff vs. Philo Farnsworth",
					"aliases": ["sarnoff vs farnsworth", "rca vs farnsworth"],
					"keywords": [["sarnoff", "farnsworth"]],
					"tier": "deep",
					"fact": "RCA chief David Sarnoff spent years fighting farm-boy inventor Philo Farnsworth in court before finally paying him royalties for electronic television patents.",
					"source": "https://en.wikipedia.org/wiki/Philo_Farnsworth"
				},
				{
					"text": "Anish Kapoor vs. Stuart Semple",
					"aliases": ["vantablack feud", "kapoor vs semple"],
					"keywords": [["kapoor", "semple"], ["vantablack"]],
					"tier": "deep",
					"fact": "After sculptor Anish Kapoor secured exclusive artistic rights to ultra-black Vantablack, artist Stuart Semple created the pinkest pink and banned only Kapoor from buying it.",
					"source": "https://en.wikipedia.org/wiki/Stuart_Semple"
				}
			]
		},
		{
			"id": "extinct-animals",
			"prompt": "Name an extinct animal",
			"category": "Lost Nature",
			"answers": [
				{
					"text": "Dodo",
					"aliases": ["dodo bird"],
					"tier": "common",
					"fact": "A flightless three-foot pigeon native to Mauritius that went extinct by the late 1600s, less than a century after Dutch sailors arrived.",
					"source": "https://en.wikipedia.org/wiki/Dodo"
				},
				{
					"text": "Woolly mammoth",
					"aliases": ["mammoth", "wooly mammoth"],
					"tier": "common",
					"fact": "While mainland mammoths died out around 10,000 years ago, an isolated herd survived on Arctic Wrangel Island until roughly 2000 BCE—after Egypt built the Great Pyramid.",
					"source": "https://en.wikipedia.org/wiki/Woolly_mammoth"
				},
				{
					"text": "Tyrannosaurus rex",
					"aliases": [
						"t rex",
						"t-rex",
						"tyrannosaurus"
					],
					"tier": "common",
					"fact": "Lived closer in time to humans today (66 million years ago) than to Stegosaurus (150 million years ago).",
					"source": "https://en.wikipedia.org/wiki/Tyrannosaurus"
				},
				{
					"text": "Saber-toothed cat",
					"aliases": [
						"smilodon",
						"saber toothed tiger",
						"sabre tooth tiger"
					],
					"tier": "common",
					"fact": "Smilodon's seven-inch canine teeth were actually fragile compared to bone-crushing lions and were likely used for precise throat bites on immobilized prey.",
					"source": "https://en.wikipedia.org/wiki/Smilodon"
				},
				{
					"text": "Passenger pigeon",
					"aliases": ["martha passenger pigeon"],
					"tier": "common",
					"fact": "Once numbered in the billions across North America in flocks that darkened skies for hours; the last individual, Martha, died at the Cincinnati Zoo in 1914.",
					"source": "https://en.wikipedia.org/wiki/Passenger_pigeon"
				},
				{
					"text": "Tasmanian tiger",
					"aliases": ["thylacine"],
					"tier": "common",
					"fact": "A striped carnivorous marsupial with a pouch and jaws that opened nearly 80 degrees; the last known thylacine died in Hobart Zoo in 1936.",
					"source": "https://en.wikipedia.org/wiki/Thylacine"
				},
				{
					"text": "Megalodon",
					"aliases": ["megalodon shark"],
					"tier": "common",
					"fact": "This ancient ocean apex predator reached an estimated 50 to 65 feet long and left behind fossilized triangular teeth larger than a human hand.",
					"source": "https://en.wikipedia.org/wiki/Megalodon"
				},
				{
					"text": "Triceratops",
					"aliases": ["three horned dinosaur"],
					"tier": "uncommon",
					"fact": "Its bony neck frill and skull could reach over eight feet long—nearly a third of the entire herbivore's body length.",
					"source": "https://en.wikipedia.org/wiki/Triceratops"
				},
				{
					"text": "Velociraptor",
					"aliases": ["raptor"],
					"tier": "uncommon",
					"fact": "Real Velociraptors were turkey-sized and covered in feathers; Jurassic Park's towering raptors were modeled more closely on its larger cousin Deinonychus.",
					"source": "https://en.wikipedia.org/wiki/Velociraptor"
				},
				{
					"text": "Great auk",
					"aliases": ["penguin of the north"],
					"tier": "uncommon",
					"fact": "The original flightless bird called a penguin lived in the North Atlantic until sailors hunted the last breeding pair on an Icelandic rock in 1844.",
					"source": "https://en.wikipedia.org/wiki/Great_auk"
				},
				{
					"text": "Moa",
					"aliases": ["giant moa"],
					"tier": "uncommon",
					"fact": "New Zealand's flightless moa stood up to 12 feet tall and were the only known birds to completely lack even vestigial wing bones.",
					"source": "https://en.wikipedia.org/wiki/Moa"
				},
				{
					"text": "Dire wolf",
					"aliases": ["aenocyon dirus"],
					"tier": "uncommon",
					"fact": "A 2021 DNA study revealed the Ice Age predator was not a close gray wolf cousin at all, having split off nearly six million years earlier.",
					"source": "https://en.wikipedia.org/wiki/Dire_wolf"
				},
				{
					"text": "Trilobite",
					"aliases": ["trilobites"],
					"tier": "uncommon",
					"fact": "These armored marine arthropods thrived in Earth's oceans for 270 million years and evolved complex compound eyes made of crystal calcite.",
					"source": "https://en.wikipedia.org/wiki/Trilobite"
				},
				{
					"text": "Quagga",
					"aliases": ["half zebra"],
					"tier": "uncommon",
					"fact": "A South African plains zebra subspecies striped only on its front half; the last quagga died in Amsterdam's zoo in 1883.",
					"source": "https://en.wikipedia.org/wiki/Quagga"
				},
				{
					"text": "Pterodactyl",
					"aliases": ["pterosaur", "pteranodon"],
					"tier": "uncommon",
					"fact": "Pterosaurs were flying reptiles, not dinosaurs, and the largest species Quetzalcoatlus had a wingspan rivaling a small fighter jet.",
					"source": "https://en.wikipedia.org/wiki/Pterosaur"
				},
				{
					"text": "Giant ground sloth",
					"aliases": ["megatherium"],
					"tier": "uncommon",
					"fact": "Elephant-sized Megatherium roamed South America until 10,000 years ago and dug massive paleoburrow tunnels still visible in Brazilian rock today.",
					"source": "https://en.wikipedia.org/wiki/Megatherium"
				},
				{
					"text": "Steller's sea cow",
					"aliases": ["stellers sea cow", "sea cow"],
					"tier": "rare",
					"fact": "A gentle 30-foot Arctic cousin of the manatee discovered by Europeans in 1741 and hunted to complete extinction just 27 years later.",
					"source": "https://en.wikipedia.org/wiki/Steller%27s_sea_cow"
				},
				{
					"text": "Carolina parakeet",
					"aliases": ["carolina parrot"],
					"tier": "rare",
					"fact": "The only parrot species native to the eastern United States went extinct in 1918, partly because flocks flew back to mourn fallen flockmates.",
					"source": "https://en.wikipedia.org/wiki/Carolina_parakeet"
				},
				{
					"text": "Irish elk",
					"aliases": ["megaloceros"],
					"tier": "rare",
					"fact": "Neither exclusively Irish nor an elk, this giant Ice Age deer regrew antlers spanning up to 12 feet wide every single spring.",
					"source": "https://en.wikipedia.org/wiki/Irish_elk"
				},
				{
					"text": "Aurochs",
					"aliases": ["wild ox"],
					"tier": "rare",
					"fact": "The massive wild ancestor of modern domestic cattle stood six feet at the shoulder until the last individual died in Poland's Jaktorów Forest in 1627.",
					"source": "https://en.wikipedia.org/wiki/Aurochs"
				},
				{
					"text": "Baiji",
					"aliases": ["yangtze river dolphin"],
					"tier": "rare",
					"fact": "Nicknamed the Goddess of the Yangtze, this freshwater Chinese dolphin was declared functionally extinct in 2006 after an intensive six-week survey found none.",
					"source": "https://en.wikipedia.org/wiki/Baiji"
				},
				{
					"text": "Golden toad",
					"aliases": ["monteverde golden toad"],
					"tier": "rare",
					"fact": "Discovered glowing bright orange in Costa Rica's cloud forest in 1966, the entire species vanished suddenly by 1989.",
					"source": "https://en.wikipedia.org/wiki/Golden_toad"
				},
				{
					"text": "Elephant bird",
					"aliases": ["aepyornis"],
					"tier": "rare",
					"fact": "Madagascar's 10-foot flightless giant laid single eggs holding two gallons—equivalent to roughly 160 chicken eggs.",
					"source": "https://en.wikipedia.org/wiki/Elephant_bird"
				},
				{
					"text": "Dunkleosteus",
					"aliases": ["armored fish"],
					"tier": "rare",
					"fact": "An armored Devonian sea predator that had no true teeth, instead snapping prey with self-sharpening bony jaw blades.",
					"source": "https://en.wikipedia.org/wiki/Dunkleosteus"
				},
				{
					"text": "Pyrenean ibex",
					"aliases": ["bucardo"],
					"tier": "rare",
					"fact": "In 2003, scientists briefly resurrected this extinct mountain goat via cloning, making it the first species ever to go extinct twice.",
					"source": "https://en.wikipedia.org/wiki/Pyrenean_ibex"
				},
				{
					"text": "Haast's eagle",
					"aliases": ["haasts eagle"],
					"tier": "deep",
					"fact": "The largest known eagle in history weighed up to 35 pounds and hunted giant moa in New Zealand until around 1400 CE.",
					"source": "https://en.wikipedia.org/wiki/Haast%27s_eagle"
				},
				{
					"text": "Gastric-brooding frog",
					"aliases": ["rheobatrachus"],
					"tier": "deep",
					"fact": "Native to Queensland rainforests until the 1980s, females swallowed their fertilized eggs, shut down stomach acid, and gave birth through their mouths.",
					"source": "https://en.wikipedia.org/wiki/Gastric-brooding_frog"
				},
				{
					"text": "Terror bird",
					"aliases": ["phorusrhacidae", "kelenken"],
					"tier": "deep",
					"fact": "Flightless South American apex predators stood up to 10 feet tall with massive hooked beaks for millions of years after the dinosaurs vanished.",
					"source": "https://en.wikipedia.org/wiki/Phorusrhacidae"
				},
				{
					"text": "Anomalocaris",
					"aliases": ["cambrian shrimp"],
					"tier": "deep",
					"fact": "One of Earth's earliest apex predators 500 million years ago, paleontologists initially mistook its front appendages, mouth, and body for three separate animals.",
					"source": "https://en.wikipedia.org/wiki/Anomalocaris"
				},
				{
					"text": "Falkland Islands wolf",
					"aliases": ["warrah"],
					"tier": "deep",
					"fact": "Charles Darwin predicted in 1833 that this remarkably tame island canid would soon vanish; settlers hunted the last one by 1876.",
					"source": "https://en.wikipedia.org/wiki/Falkland_Islands_wolf"
				},
				{
					"text": "Glyptodon",
					"aliases": ["giant armadillo"],
					"tier": "deep",
					"fact": "Volkswagen Beetle-sized prehistoric armadillo relatives wore solid domed shells of bone plates and swung club-like tails.",
					"source": "https://en.wikipedia.org/wiki/Glyptodon"
				},
				{
					"text": "Tully monster",
					"aliases": ["tullimonstrum"],
					"tier": "deep",
					"fact": "Illinois's official state fossil is a bizarre 300-million-year-old soft-bodied sea creature with eyes on a crossbar and a claw-tipped proboscis.",
					"source": "https://en.wikipedia.org/wiki/Tullimonstrum"
				}
			]
		},
		{
			"id": "strange-animals",
			"prompt": "Name a strange or bizarre real animal",
			"category": "Weird Science",
			"answers": [
				{
					"text": "Platypus",
					"aliases": ["duck billed platypus"],
					"tier": "common",
					"fact": "Lays eggs, sweats milk, glows blue-green under UV light, hunts with electroreception, and males carry venomous ankle spurs.",
					"source": "https://en.wikipedia.org/wiki/Platypus"
				},
				{
					"text": "Axolotl",
					"aliases": ["mexican walking fish"],
					"tier": "common",
					"fact": "A permanently aquatic salamander native to Mexico City's canals that can cleanly regenerate entire severed limbs, spinal cords, and parts of its heart.",
					"source": "https://en.wikipedia.org/wiki/Axolotl"
				},
				{
					"text": "Narwhal",
					"aliases": ["unicorn whale"],
					"tier": "common",
					"fact": "Its famous spiral unicorn horn is actually an overgrown left canine tooth packed with millions of nerve endings that sense seawater salinity.",
					"source": "https://en.wikipedia.org/wiki/Narwhal"
				},
				{
					"text": "Blobfish",
					"aliases": ["psychrolutes marcidus"],
					"tier": "common",
					"fact": "At its native deep-sea pressure off Australia it looks like an ordinary fish; it only turns gelatinous when rapidly hauled to the surface.",
					"source": "https://en.wikipedia.org/wiki/Psychrolutes_marcidus"
				},
				{
					"text": "Pangolin",
					"aliases": ["scaly anteater"],
					"tier": "common",
					"fact": "The world's only truly scaly mammal curls into an armored ball of keratin scales when threatened and flicks a tongue longer than its body.",
					"source": "https://en.wikipedia.org/wiki/Pangolin"
				},
				{
					"text": "Naked mole-rat",
					"aliases": ["naked mole rat"],
					"tier": "common",
					"fact": "Lives up to 30 years underground, feels almost no acid pain, rarely develops cancer, and can survive 18 minutes without oxygen.",
					"source": "https://en.wikipedia.org/wiki/Naked_mole-rat"
				},
				{
					"text": "Tardigrade",
					"aliases": ["water bear", "moss piglet"],
					"tier": "common",
					"fact": "Microscopic eight-legged animals that dry out into a glass-like state to survive boiling heat, freezing cold, crushing pressure, and the vacuum of space.",
					"source": "https://en.wikipedia.org/wiki/Tardigrade"
				},
				{
					"text": "Aye-aye",
					"aliases": ["aye aye"],
					"tier": "uncommon",
					"fact": "A nocturnal Madagascar lemur that taps hollow tree bark with an extra-long skeletal middle finger to echolocate and scoop out grubs.",
					"source": "https://en.wikipedia.org/wiki/Aye-aye"
				},
				{
					"text": "Mantis shrimp",
					"aliases": ["peacock mantis shrimp"],
					"tier": "uncommon",
					"fact": "Punches prey with the acceleration of a .22 caliber bullet, boiling the water around its club in a brief flash of light.",
					"source": "https://en.wikipedia.org/wiki/Mantis_shrimp"
				},
				{
					"text": "Star-nosed mole",
					"aliases": ["star nosed mole"],
					"tier": "uncommon",
					"fact": "Its snout sprouts 22 fleshy pink tentacles packed with 25,000 touch receptors, letting it spot and eat an insect in less than a quarter second.",
					"source": "https://en.wikipedia.org/wiki/Star-nosed_mole"
				},
				{
					"text": "Okapi",
					"aliases": ["forest giraffe"],
					"tier": "uncommon",
					"fact": "Sporting zebra-striped legs in the Congo rainforest, the elusive okapi is actually the giraffe's only living close relative.",
					"source": "https://en.wikipedia.org/wiki/Okapi"
				},
				{
					"text": "Shoebill",
					"aliases": ["shoebill stork"],
					"tier": "uncommon",
					"fact": "A five-foot-tall African wetland bird with a clog-shaped beak that stands motionless for hours and clatters its bill like a machine gun.",
					"source": "https://en.wikipedia.org/wiki/Shoebill"
				},
				{
					"text": "Anglerfish",
					"aliases": ["deep sea anglerfish"],
					"tier": "uncommon",
					"fact": "Deep-sea females dangle a bioluminescent lure filled with glowing bacteria, while tiny males permanently fuse into the female's bloodstream.",
					"source": "https://en.wikipedia.org/wiki/Anglerfish"
				},
				{
					"text": "Capybara",
					"aliases": ["giant rodent"],
					"tier": "uncommon",
					"fact": "The world's largest rodent weighs up to 140 pounds, swims with webbed feet, and is famously calm enough for birds and monkeys to nap on it.",
					"source": "https://en.wikipedia.org/wiki/Capybara"
				},
				{
					"text": "Echidna",
					"aliases": ["spiny anteater"],
					"tier": "uncommon",
					"fact": "Alongside the platypus, Australia's spiny echidna is one of only two living egg-laying mammal groups on Earth.",
					"source": "https://en.wikipedia.org/wiki/Echidna"
				},
				{
					"text": "Goblin shark",
					"aliases": ["mitsukurina owstoni"],
					"tier": "uncommon",
					"fact": "A rare pink deep-sea shark with a long flat snout that slingshots its entire jaw forward out of its mouth to snag prey.",
					"source": "https://en.wikipedia.org/wiki/Goblin_shark"
				},
				{
					"text": "Immortal jellyfish",
					"aliases": ["turritopsis dohrnii"],
					"tier": "rare",
					"fact": "When injured or starving, Turritopsis dohrnii can reverse its biological clock back into an immature polyp and grow all over again.",
					"source": "https://en.wikipedia.org/wiki/Turritopsis_dohrnii"
				},
				{
					"text": "Pistol shrimp",
					"aliases": ["snapping shrimp"],
					"tier": "rare",
					"fact": "Snaps one oversized claw shut so fast it shoots a cavitation bubble louder than a jet engine, briefly reaching temperatures near the Sun's surface.",
					"source": "https://en.wikipedia.org/wiki/Alpheidae"
				},
				{
					"text": "Barreleye fish",
					"aliases": ["macropinna microstoma"],
					"tier": "rare",
					"fact": "A deep-sea fish with a completely transparent fluid-filled dome head so its glowing green tubular eyes can swivel straight upward through its skull.",
					"source": "https://en.wikipedia.org/wiki/Macropinna_microstoma"
				},
				{
					"text": "Saiga antelope",
					"aliases": ["saiga"],
					"tier": "rare",
					"fact": "A steppe antelope with a huge inflatable trunk-like nose that warms freezing winter air and filters out summer dust storms.",
					"source": "https://en.wikipedia.org/wiki/Saiga_antelope"
				},
				{
					"text": "Glass frog",
					"aliases": ["hyalinobatrachium"],
					"tier": "rare",
					"fact": "Translucent belly skin reveals its beating heart; while sleeping on leaves, it hides nearly 90 percent of its red blood cells inside its liver.",
					"source": "https://en.wikipedia.org/wiki/Glass_frog"
				},
				{
					"text": "Pink fairy armadillo",
					"aliases": ["chlamyphorus truncatus"],
					"tier": "rare",
					"fact": "Argentina's smallest armadillo fits in a palm, sports a rose-pink shell over silky white fur, and swims rapidly through desert sand.",
					"source": "https://en.wikipedia.org/wiki/Pink_fairy_armadillo"
				},
				{
					"text": "Bombardier beetle",
					"aliases": ["brachinus"],
					"tier": "rare",
					"fact": "Mixes two separate chemical chambers inside its abdomen to fire a rapid-pulse spray of boiling defensive liquid at predators.",
					"source": "https://en.wikipedia.org/wiki/Bombardier_beetle"
				},
				{
					"text": "Vampire squid",
					"aliases": ["vampyroteuthis infernalis"],
					"tier": "rare",
					"fact": "Despite its fearsome name, this deep-sea cephalopod eats falling marine snow and shoots clouds of glowing blue mucus instead of black ink.",
					"source": "https://en.wikipedia.org/wiki/Vampire_squid"
				},
				{
					"text": "Mimic octopus",
					"aliases": ["thaumoctopus mimicus"],
					"tier": "rare",
					"fact": "Discovered in Indonesia in 1998, it dynamically shifts shape and swimming style to impersonate lionfish, flatfish, and venomous sea snakes.",
					"source": "https://en.wikipedia.org/wiki/Mimic_octopus"
				},
				{
					"text": "Scaly-foot snail",
					"aliases": ["sea pangolin", "volcano snail"],
					"tier": "deep",
					"fact": "Lives near scalding Indian Ocean hydrothermal vents and incorporates real iron sulfide into its shell and armored foot scales—making it magnetic.",
					"source": "https://en.wikipedia.org/wiki/Scaly-foot_gastropod"
				},
				{
					"text": "Binturong",
					"aliases": ["bearcat"],
					"tier": "deep",
					"fact": "A shaggy Southeast Asian tree-dwelling mammal whose scent glands naturally emit the exact chemical compound that gives hot buttered popcorn its smell.",
					"source": "https://en.wikipedia.org/wiki/Binturong"
				},
				{
					"text": "Babirusa",
					"aliases": ["deer pig"],
					"tier": "deep",
					"fact": "Male Indonesian wild pigs grow upper canine tusks that pierce straight up through the skin of their snouts and curve backward toward their foreheads.",
					"source": "https://en.wikipedia.org/wiki/Babirusa"
				},
				{
					"text": "Leaf sheep sea slug",
					"aliases": ["costasiella kuroshimae", "leaf sheep"],
					"tier": "deep",
					"fact": "A tiny cartoon-faced sea slug that steals chloroplasts from the algae it eats and uses them to generate energy via photosynthesis.",
					"source": "https://en.wikipedia.org/wiki/Costasiella_kuroshimae"
				},
				{
					"text": "Hoatzin",
					"aliases": ["stinkbird"],
					"tier": "deep",
					"fact": "A South American swamp bird whose chicks hatch with prehistoric functional claws on their wingtips to climb back into trees if they fall.",
					"source": "https://en.wikipedia.org/wiki/Hoatzin"
				},
				{
					"text": "Olm",
					"aliases": ["proteus anguinus", "human fish"],
					"tier": "deep",
					"fact": "A blind, pale European cave salamander that can live over a century, go ten years without eating, and once stayed in one spot for seven years.",
					"source": "https://en.wikipedia.org/wiki/Olm"
				},
				{
					"text": "Sarcastic fringehead",
					"aliases": ["neoclinus blanchardi"],
					"tier": "deep",
					"fact": "A small Pacific fish that defends its burrow by unfolding an enormous neon-lined mouth to wrestle rivals jaw-to-jaw.",
					"source": "https://en.wikipedia.org/wiki/Sarcastic_fringehead"
				}
			]
		},
		{
			"id": "abandoned-places",
			"prompt": "Name a famous abandoned place or ghost town",
			"category": "Lost & Hidden",
			"answers": [
				{
					"text": "Pripyat",
					"aliases": ["chernobyl", "pripyat ukraine"],
					"tier": "common",
					"fact": "Home to nearly 50,000 people until the April 1986 Chernobyl disaster forced a hasty evacuation; its bright yellow Ferris wheel never officially opened.",
					"source": "https://en.wikipedia.org/wiki/Pripyat"
				},
				{
					"text": "Pompeii",
					"aliases": ["herculaneum"],
					"tier": "common",
					"fact": "Buried under up to 20 feet of volcanic ash when Mount Vesuvius erupted in 79 CE, preserving Roman street food counters and graffiti intact.",
					"source": "https://en.wikipedia.org/wiki/Pompeii"
				},
				{
					"text": "Alcatraz",
					"aliases": ["alcatraz island", "the rock"],
					"tier": "common",
					"fact": "The notorious San Francisco Bay federal prison closed in 1963 due to high operating costs and crumbling saltwater-eroded concrete.",
					"source": "https://en.wikipedia.org/wiki/Alcatraz_Island"
				},
				{
					"text": "Machu Picchu",
					"aliases": ["lost city of the incas"],
					"tier": "common",
					"fact": "Built high in the Peruvian Andes around 1450 as an Inca royal estate, it was abandoned a century later and stayed unknown to Spanish conquistadors.",
					"source": "https://en.wikipedia.org/wiki/Machu_Picchu"
				},
				{
					"text": "Centralia, Pennsylvania",
					"aliases": ["centralia"],
					"tier": "common",
					"fact": "An underground coal-seam fire started in 1962 beneath this Pennsylvania town has burned continuously for over 60 years, reducing its population to under five.",
					"source": "https://en.wikipedia.org/wiki/Centralia,_Pennsylvania"
				},
				{
					"text": "Hashima Island",
					"aliases": ["battleship island", "gunkanjima"],
					"tier": "common",
					"fact": "Once the most densely populated place on Earth for undersea coal miners off Nagasaki, the concrete island emptied completely in 1974.",
					"source": "https://en.wikipedia.org/wiki/Hashima_Island"
				},
				{
					"text": "Petra",
					"aliases": ["rose city"],
					"tier": "common",
					"fact": "Carved directly into pink sandstone cliffs by the Nabataeans over 2,000 years ago, the Jordanian trading hub was abandoned after earthquakes and shifting trade routes.",
					"source": "https://en.wikipedia.org/wiki/Petra"
				},
				{
					"text": "Bodie, California",
					"aliases": ["bodie"],
					"tier": "uncommon",
					"fact": "A booming 1880s Gold Rush town now preserved in a state of arrested decay with stocked general-store shelves and dusty saloons left as residents exited.",
					"source": "https://en.wikipedia.org/wiki/Bodie,_California"
				},
				{
					"text": "Kolmanskop",
					"aliases": ["kolmanskop namibia"],
					"tier": "uncommon",
					"fact": "A wealthy German diamond-mining town in Namibia complete with a bowling alley and hospital that is now half-buried in drifting desert sand dunes.",
					"source": "https://en.wikipedia.org/wiki/Kolmanskop"
				},
				{
					"text": "Six Flags New Orleans",
					"aliases": ["jazzland", "abandoned six flags"],
					"tier": "uncommon",
					"fact": "Submerged in brackish floodwater during Hurricane Katrina in 2005, the empty theme park stood for two decades as a Hollywood film set before demolition began.",
					"source": "https://en.wikipedia.org/wiki/Six_Flags_New_Orleans"
				},
				{
					"text": "City Hall subway station",
					"aliases": ["old city hall station", "abandoned nyc subway"],
					"tier": "uncommon",
					"fact": "Opened in 1904 with vaulted Guastavino tile arches and brass chandeliers, New York's original flagship subway station closed in 1945 because its curved platform was too short.",
					"source": "https://en.wikipedia.org/wiki/City_Hall_station_(IRT_Lexington_Avenue_Line)"
				},
				{
					"text": "Angkor Wat",
					"aliases": ["angkor"],
					"tier": "uncommon",
					"fact": "The massive 12th-century Khmer capital in Cambodia once housed hundreds of thousands before jungle trees enveloped its stone temples.",
					"source": "https://en.wikipedia.org/wiki/Angkor"
				},
				{
					"text": "Michigan Central Station",
					"aliases": ["detroit train station"],
					"tier": "uncommon",
					"fact": "After standing empty for 30 years as a symbol of urban decay, Ford spent six years restoring the landmark Detroit depot and reopened it in 2024.",
					"source": "https://en.wikipedia.org/wiki/Michigan_Central_Station"
				},
				{
					"text": "Waverly Hills Sanatorium",
					"aliases": ["waverly hills"],
					"tier": "uncommon",
					"fact": "A towering Gothic tuberculosis hospital in Louisville, Kentucky, that closed in 1961 after antibiotics made sanatoriums obsolete.",
					"source": "https://en.wikipedia.org/wiki/Waverly_Hills_Sanatorium"
				},
				{
					"text": "Disney's River Country",
					"aliases": ["river country", "discovery island"],
					"tier": "uncommon",
					"fact": "Walt Disney World's original 1976 water park sat untouched and overgrown by vines for nearly 18 years after closing in 2001.",
					"source": "https://en.wikipedia.org/wiki/Disney%27s_River_Country"
				},
				{
					"text": "Rhyolite",
					"aliases": [
						"rhyolite",
						"rhyolite nevada",
						"rhyolite ghost town"
					],
					"tier": "uncommon",
					"fact": "Rhyolite boomed near Death Valley in 1905 with a stock exchange and a house built from 50,000 beer bottles, then emptied completely within a decade.",
					"source": "https://en.wikipedia.org/wiki/Rhyolite,_Nevada"
				},
				{
					"text": "Pyramiden",
					"aliases": ["pyramiden svalbard"],
					"tier": "rare",
					"fact": "An Arctic Soviet coal-mining settlement on Norway's Svalbard archipelago abruptly vacated in 1998, leaving the world's northernmost Lenin statue intact.",
					"source": "https://en.wikipedia.org/wiki/Pyramiden"
				},
				{
					"text": "Varosha",
					"aliases": ["famagusta varosha"],
					"tier": "rare",
					"fact": "Once a glamorous Cypriot beach resort visited by Hollywood stars, its high-rise hotels were fenced off and abandoned in 1974 during the Cyprus conflict.",
					"source": "https://en.wikipedia.org/wiki/Varosha,_Famagusta"
				},
				{
					"text": "Oradour-sur-Glane",
					"aliases": ["oradour"],
					"tier": "rare",
					"fact": "After a tragic 1944 WWII massacre, France preserved the ruined village untouched as a permanent memorial while building a new town beside it.",
					"source": "https://en.wikipedia.org/wiki/Oradour-sur-Glane"
				},
				{
					"text": "Craco, Italy",
					"aliases": ["craco"],
					"tier": "rare",
					"fact": "A dramatic hilltop medieval village in southern Italy evacuated after landslides and a 1980 earthquake, now frequently used as a film backdrop.",
					"source": "https://en.wikipedia.org/wiki/Craco"
				},
				{
					"text": "Maunsell Sea Forts",
					"aliases": ["maunsell forts", "red sands forts"],
					"tier": "rare",
					"fact": "Stilted steel anti-aircraft towers built in Britain's Thames Estuary during WWII later housed 1960s pirate radio stations after the military left.",
					"source": "https://en.wikipedia.org/wiki/Maunsell_Forts"
				},
				{
					"text": "Buzludzha Monument",
					"aliases": ["buzludzha"],
					"tier": "rare",
					"fact": "A giant concrete UFO-shaped Communist Party hall built atop a Bulgarian mountain peak in 1981 that fell into dramatic ruin after 1989.",
					"source": "https://en.wikipedia.org/wiki/Buzludzha_monument"
				},
				{
					"text": "North Brother Island",
					"aliases": ["riverside hospital"],
					"tier": "rare",
					"fact": "Sitting in New York's East River, the abandoned quarantine island where Typhoid Mary was held for decades is now a protected bird sanctuary.",
					"source": "https://en.wikipedia.org/wiki/North_Brother_Island_(New_York_City)"
				},
				{
					"text": "Nara Dreamland",
					"aliases": ["nara dreamland japan"],
					"tier": "rare",
					"fact": "Japan's 1961 knockoff of Disneyland stood eerily empty with its pink castle and wooden roller coaster for a decade before demolition in 2016.",
					"source": "https://en.wikipedia.org/wiki/Nara_Dreamland"
				},
				{
					"text": "Kowloon Walled City",
					"aliases": ["kowloon"],
					"tier": "rare",
					"fact": "An ungoverned Hong Kong enclave packed 35,000 residents into 6.4 acres of interlocking high-rises before it was cleared and turned into a park in 1994.",
					"source": "https://en.wikipedia.org/wiki/Kowloon_Walled_City"
				},
				{
					"text": "Fordlândia",
					"aliases": ["fordlandia"],
					"tier": "deep",
					"fact": "Henry Ford built an American Midwest-style company town deep in the Brazilian Amazon in 1928 to grow rubber, but leaf blight doomed the project.",
					"source": "https://en.wikipedia.org/wiki/Fordl%C3%A2ndia"
				},
				{
					"text": "Houtouwan",
					"aliases": ["shengshan island", "green village china"],
					"tier": "deep",
					"fact": "An island fishing village near Shanghai abandoned in the 1990s is now swallowed wall-to-roof in lush green ivy.",
					"source": "https://en.wikipedia.org/wiki/Houtouwan"
				},
				{
					"text": "Burj Al Babas",
					"aliases": ["turkey castle ghost town"],
					"tier": "deep",
					"fact": "Over 500 identical miniature Disney-style chateaus sit unfinished and empty in a Turkish valley after the developer went bankrupt in 2019.",
					"source": "https://en.wikipedia.org/wiki/Burj_Al_Babas"
				},
				{
					"text": "Ross Island, Andaman",
					"aliases": ["netaji subhas chandra bose island", "ross island"],
					"tier": "deep",
					"fact": "Once the plush British administrative headquarters of India's Andaman Islands, massive banyan roots have wrapped around its ruined church and ballroom.",
					"source": "https://en.wikipedia.org/wiki/Netaji_Subhas_Chandra_Bose_Island"
				},
				{
					"text": "Bannerman Castle",
					"aliases": ["pollepel island"],
					"tier": "deep",
					"fact": "A Scottish-style castle built on a Hudson River island in 1901 to store surplus military ammunition—until a 1920 gunpowder blast blew away half the arsenal.",
					"source": "https://en.wikipedia.org/wiki/Pollepel_Island"
				},
				{
					"text": "Tianducheng",
					"aliases": ["fake paris china"],
					"tier": "deep",
					"fact": "A Chinese housing development built in 2007 complete with a 354-foot Eiffel Tower replica sat largely empty for years before slowly filling with residents.",
					"source": "https://en.wikipedia.org/wiki/Tianducheng"
				},
				{
					"text": "Kayaköy",
					"aliases": ["kayakoy", "karmylassos"],
					"tier": "deep",
					"fact": "Hundreds of roofless stone houses climb a Turkish mountainside, deserted since the 1923 population exchange between Greece and Turkey.",
					"source": "https://en.wikipedia.org/wiki/Kayak%C3%B6y"
				}
			]
		},
		{
			"id": "famous-flops",
			"prompt": "Name a famous business, movie, or product flop",
			"category": "Disasters & Flops",
			"answers": [
				{
					"text": "New Coke",
					"aliases": ["coca cola new coke"],
					"tier": "common",
					"fact": "Coca-Cola changed its 99-year-old recipe in April 1985; public outrage forced it to bring back Coca-Cola Classic just 79 days later.",
					"source": "https://en.wikipedia.org/wiki/New_Coke"
				},
				{
					"text": "Ford Edsel",
					"aliases": ["edsel"],
					"tier": "common",
					"fact": "Hyped by Ford as the car of the future in 1957, poor quality and its horse-collar grille turned the Edsel into the dictionary synonym for failure.",
					"source": "https://en.wikipedia.org/wiki/Edsel"
				},
				{
					"text": "Crystal Pepsi",
					"aliases": ["clear pepsi"],
					"tier": "common",
					"fact": "Pepsi spent $40 million launching a clear caffeine-free cola in 1992, but consumers expected lemon-lime flavor and sales fizzled within two years.",
					"source": "https://en.wikipedia.org/wiki/Crystal_Pepsi"
				},
				{
					"text": "Google Glass",
					"aliases": ["project glass"],
					"tier": "common",
					"fact": "The $1,500 camera-equipped smart glasses drew bans from bars and theaters and earned wearers the mocking nickname Glassholes before consumer sales stopped.",
					"source": "https://en.wikipedia.org/wiki/Google_Glass"
				},
				{
					"text": "Fyre Festival",
					"aliases": ["fyre fest"],
					"tier": "common",
					"fact": "Promoted by supermodels as an ultra-luxury island music event in 2017, attendees landed to find wet disaster-relief tents and no bands.",
					"source": "https://en.wikipedia.org/wiki/Fyre_Festival"
				},
				{
					"text": "E.T. the Extra-Terrestrial video game",
					"aliases": ["et atari", "atari et"],
					"tier": "common",
					"fact": "Rushed to completion in five weeks for Christmas 1982, millions of unsold cartridges were buried in a New Mexico landfill.",
					"source": "https://en.wikipedia.org/wiki/E.T._the_Extra-Terrestrial_(video_game)"
				},
				{
					"text": "Virtual Boy",
					"aliases": ["nintendo virtual boy"],
					"tier": "common",
					"fact": "Nintendo's tabletop 1995 red-and-black 3D headset caused headaches and sold fewer than 800,000 units, making it Nintendo's worst-selling console.",
					"source": "https://en.wikipedia.org/wiki/Virtual_Boy"
				},
				{
					"text": "Quibi",
					"aliases": ["quick bites"],
					"tier": "uncommon",
					"fact": "Raised $1.75 billion for 10-minute smartphone-only shows right as 2020 lockdowns put everyone at home watching big TVs, shutting down in six months.",
					"source": "https://en.wikipedia.org/wiki/Quibi"
				},
				{
					"text": "DeLorean DMC-12",
					"aliases": ["delorean"],
					"tier": "uncommon",
					"fact": "Immortalized by Back to the Future, John DeLorean's gull-wing stainless-steel sports car company actually went bankrupt after building only about 9,000 cars.",
					"source": "https://en.wikipedia.org/wiki/DMC_DeLorean"
				},
				{
					"text": "Segway",
					"aliases": ["segway pt"],
					"tier": "uncommon",
					"fact": "Hyped before its 2001 reveal as bigger than the PC and destined to redesign cities, it ended up mostly used by mall security and tour guides.",
					"source": "https://en.wikipedia.org/wiki/Segway"
				},
				{
					"text": "Samsung Galaxy Note 7",
					"aliases": ["galaxy note 7", "note 7"],
					"tier": "uncommon",
					"fact": "Discontinued just two months after launch in 2016 and banned from commercial flights worldwide after battery defects caused phones to catch fire.",
					"source": "https://en.wikipedia.org/wiki/Samsung_Galaxy_Note_7"
				},
				{
					"text": "Amazon Fire Phone",
					"aliases": ["fire phone"],
					"tier": "uncommon",
					"fact": "Amazon's 2014 smartphone featuring four front-facing 3D cameras was marked down to 99 cents within months and cost Amazon a $170 million write-off.",
					"source": "https://en.wikipedia.org/wiki/Fire_Phone"
				},
				{
					"text": "Wii U",
					"aliases": ["nintendo wii u"],
					"tier": "uncommon",
					"fact": "Confusing marketing left many shoppers thinking it was just a tablet accessory for the Wii, selling 13.5 million units before the Switch rescued Nintendo.",
					"source": "https://en.wikipedia.org/wiki/Wii_U"
				},
				{
					"text": "Cats (2019 film)",
					"aliases": ["cats movie", "cats 2019"],
					"tier": "uncommon",
					"fact": "Unfinished digital fur visual effects were so jarring that Universal literally shipped an updated patch to movie theaters after opening weekend.",
					"source": "https://en.wikipedia.org/wiki/Cats_(2019_film)"
				},
				{
					"text": "Waterworld",
					"aliases": ["kevin costner waterworld"],
					"tier": "uncommon",
					"fact": "At $175 million, it became the most expensive film ever made in 1995 after a hurricane sank its floating set, though video sales eventually helped it break even.",
					"source": "https://en.wikipedia.org/wiki/Waterworld"
				},
				{
					"text": "Betamax",
					"aliases": ["sony betamax"],
					"tier": "uncommon",
					"fact": "Sony's early videocassette format lost the home market to VHS in the 1980s, though Sony didn't stop making blank Betamax tapes until 2016.",
					"source": "https://en.wikipedia.org/wiki/Betamax"
				},
				{
					"text": "Apple Newton",
					"aliases": ["newton messagepad"],
					"tier": "rare",
					"fact": "Apple's 1993 pocket computer pioneered the touchscreen PDA, but its quirky handwriting recognition was relentlessly mocked on The Simpsons.",
					"source": "https://en.wikipedia.org/wiki/Apple_Newton"
				},
				{
					"text": "McDLT",
					"aliases": ["mcdonalds mcdlt", "arch deluxe"],
					"tier": "rare",
					"fact": "McDonald's served its 1980s burger in a giant double-sided Styrofoam box to keep the hot side hot and the cool side cool, before environmental backlash killed it.",
					"source": "https://en.wikipedia.org/wiki/McDonald%27s_products"
				},
				{
					"text": "Heaven's Gate (1980 film)",
					"aliases": ["heavens gate movie"],
					"tier": "rare",
					"fact": "Director Michael Cimino's runaway Western budget of $44 million grossed just $3.5 million, effectively sinking studio United Artists.",
					"source": "https://en.wikipedia.org/wiki/Heaven%27s_Gate_(film)"
				},
				{
					"text": "John Carter (2012 film)",
					"aliases": ["john carter"],
					"tier": "rare",
					"fact": "Disney's ambitious Mars sci-fi epic led to an estimated $200 million studio write-down—one of the biggest box-office losses in cinema history.",
					"source": "https://en.wikipedia.org/wiki/John_Carter_(film)"
				},
				{
					"text": "A&W Third-Pound Burger",
					"aliases": ["third pound burger", "1/3 pound burger"],
					"tier": "rare",
					"fact": "In the 1980s, A&W's bigger, cheaper third-pound burger failed against McDonald's Quarter Pounder because focus groups thought 1/3 was smaller than 1/4.",
					"source": "https://en.wikipedia.org/wiki/A%26W_Restaurants"
				},
				{
					"text": "Heinz EZ Squirt green ketchup",
					"aliases": ["green ketchup", "purple ketchup"],
					"tier": "rare",
					"fact": "Sold over 25 million bottles of neon green and purple ketchup starting in 2000 before novelty faded and shelves cleared by 2006.",
					"source": "https://en.wikipedia.org/wiki/Heinz_Tomato_Ketchup"
				},
				{
					"text": "Sony MiniDisc",
					"aliases": ["minidisc"],
					"tier": "rare",
					"fact": "Huge in Japan during the 1990s, Sony's rewriteable optical discs flopped in the US as MP3 players and cheap CD burners took over.",
					"source": "https://en.wikipedia.org/wiki/MiniDisc"
				},
				{
					"text": "Colgate Kitchen Entrees",
					"aliases": ["colgate lasagna", "colgate frozen dinners"],
					"tier": "rare",
					"fact": "In the early 1980s, the toothpaste brand test-marketed frozen ready-to-eat meals under the Colgate name, which shoppers found unappetizing.",
					"source": "https://en.wikipedia.org/wiki/Museum_of_Failure"
				},
				{
					"text": "Nokia N-Gage",
					"aliases": ["n-gage", "ngage"],
					"tier": "rare",
					"fact": "Nokia's 2003 hybrid phone and game console required users to talk into its thin side edge—earning the nickname sidetalking—and remove the battery to swap games.",
					"source": "https://en.wikipedia.org/wiki/N-Gage_(device)"
				},
				{
					"text": "Juicero",
					"aliases": ["juicero press"],
					"tier": "deep",
					"fact": "Silicon Valley investors poured $120 million into a $699 internet-connected juice squeezer that Bloomberg showed was no better than squeezing the bags by hand.",
					"source": "https://en.wikipedia.org/wiki/Juicero"
				},
				{
					"text": "Wow! Chips with Olestra",
					"aliases": ["olestra", "wow chips"],
					"tier": "deep",
					"fact": "Frito-Lay's fat-free 1998 potato chips had to carry an FDA warning label about unpleasant digestive side effects, sinking sales rapidly.",
					"source": "https://en.wikipedia.org/wiki/Olestra"
				},
				{
					"text": "Pets.com",
					"aliases": ["pets dot com"],
					"tier": "deep",
					"fact": "Famous for its talking sock puppet mascot and a $2 million Super Bowl ad, the dot-com retailer went bust just nine months after its 2000 IPO.",
					"source": "https://en.wikipedia.org/wiki/Pets.com"
				},
				{
					"text": "Microsoft Bob",
					"aliases": ["ms bob"],
					"tier": "deep",
					"fact": "A 1995 cartoon living-room interface for Windows that flopped critically, though its dog assistant helped inspire Clippy and the Comic Sans font.",
					"source": "https://en.wikipedia.org/wiki/Microsoft_Bob"
				},
				{
					"text": "Harley-Davidson Perfume",
					"aliases": ["harley perfume"],
					"tier": "deep",
					"fact": "In the 1990s, the motorcycle maker licensed branded colognes like Hot Road and Destiny, alienating die-hard riders who saw it as selling out.",
					"source": "https://en.wikipedia.org/wiki/Museum_of_Failure"
				},
				{
					"text": "Sinclair C5",
					"aliases": ["c5"],
					"tier": "deep",
					"fact": "Tech visionary Clive Sinclair's 1985 open-top electric tricycle rode dangerously low beside traffic and struggled up hills, selling only around 5,000 units.",
					"source": "https://en.wikipedia.org/wiki/Sinclair_C5"
				},
				{
					"text": "Cheetos Lip Balm",
					"aliases": ["cheetos chapstick"],
					"tier": "deep",
					"fact": "Launched by Frito-Lay in 2005 with real artificial cheese flavor, it quickly earned a permanent showcase spot at the Museum of Failure.",
					"source": "https://en.wikipedia.org/wiki/Cheetos"
				}
			]
		},
		{
			"id": "internet-mysteries",
			"prompt": "Name a famous internet mystery",
			"category": "Modern Rabbit Holes",
			"answers": [
				{
					"text": "Cicada 3301",
					"aliases": ["cicada", "3301"],
					"tier": "common",
					"fact": "Starting in January 2012, an anonymous group posted complex cryptography, steganography, and real-world poster puzzles worldwide; its true creators remain unknown.",
					"source": "https://en.wikipedia.org/wiki/Cicada_3301"
				},
				{
					"text": "Satoshi Nakamoto",
					"aliases": ["satoshi", "bitcoin creator"],
					"tier": "common",
					"fact": "The pseudonymous creator of Bitcoin mined roughly one million bitcoins worth tens of billions before vanishing from public forums in 2011.",
					"source": "https://en.wikipedia.org/wiki/Satoshi_Nakamoto"
				},
				{
					"text": "The Most Mysterious Song on the Internet",
					"aliases": [
						"like the wind",
						"subways of your mind",
						"most mysterious song"
					],
					"tier": "common",
					"fact": "After a 17-year global search for a 1980s German radio cassette recording, Reddit sleuths finally identified it in November 2024 as Subways of Your Mind by FEX.",
					"source": "https://en.wikipedia.org/wiki/Subways_of_Your_Mind"
				},
				{
					"text": "The Dress (blue and black vs. white and gold)",
					"aliases": ["the dress", "blue and black dress"],
					"keywords": [["the dress"], ["gold", "dress"]],
					"tier": "common",
					"fact": "A washed-out 2015 Tumblr photo split the world over whether a real blue-and-black lace dress looked white and gold, sparking peer-reviewed vision studies.",
					"source": "https://en.wikipedia.org/wiki/The_dress"
				},
				{
					"text": "Webdriver Torso",
					"aliases": ["webdriver"],
					"tier": "common",
					"fact": "A YouTube channel uploading hundreds of thousands of 11-second videos of colored rectangles and beeps turned out to be Google's own automated video quality test.",
					"source": "https://en.wikipedia.org/wiki/Webdriver_Torso"
				},
				{
					"text": "Yanny or Laurel",
					"aliases": ["yanny laurel", "laurel yanny"],
					"tier": "common",
					"fact": "In 2018, a recording of opera singer Jay Aubrey Jones reading the word laurel from Vocabulary.com divided listeners depending on which sound frequencies their brains prioritized.",
					"source": "https://en.wikipedia.org/wiki/Yanny_or_Laurel"
				},
				{
					"text": "Dead Internet Theory",
					"aliases": ["dead internet"],
					"tier": "common",
					"fact": "A viral theory claiming most online activity and cultural discussion is generated by bots and algorithms rather than real human beings.",
					"source": "https://en.wikipedia.org/wiki/Dead_Internet_theory"
				},
				{
					"text": "A858",
					"aliases": ["r/a858de45f56d9bc9"],
					"tier": "uncommon",
					"fact": "For years, a Reddit subreddit posted coded hexadecimal blocks every few hours, drawing thousands of codebreakers before going private.",
					"source": "https://en.wikipedia.org/wiki/List_of_Internet_phenomena"
				},
				{
					"text": "John Titor",
					"aliases": ["titor", "time traveler 2036"],
					"tier": "uncommon",
					"fact": "In 2000 and 2001, a forum poster claiming to be an American soldier from 2036 sent back to fetch an IBM 5100 computer captivated early internet boards.",
					"source": "https://en.wikipedia.org/wiki/John_Titor"
				},
				{
					"text": "Marble Hornets",
					"aliases": ["marblehornets"],
					"tier": "uncommon",
					"fact": "A 2009 found-footage YouTube web series about a missing film student that helped launch the Slender Man and online alternate reality game booms.",
					"source": "https://en.wikipedia.org/wiki/Marble_Hornets"
				},
				{
					"text": "Celebrity Number Six",
					"aliases": ["celebrity number 6"],
					"tier": "uncommon",
					"fact": "For four years, internet sleuths hunted for the mystery face printed on a Finnish fabric curtain—solving it in September 2024 as Spanish model Leticia Sardá.",
					"source": "https://en.wikipedia.org/wiki/Celebrity_Number_Six"
				},
				{
					"text": "Shazaam Sinbad genie movie",
					"aliases": [
						"sinbad genie",
						"shazaam",
						"mandela effect"
					],
					"tier": "uncommon",
					"fact": "Thousands vividly remember comedian Sinbad starring in a 1990s genie movie called Shazaam, though no such film ever existed.",
					"source": "https://en.wikipedia.org/wiki/Mandela_Effect"
				},
				{
					"text": "QAnon identity",
					"aliases": ["qanon"],
					"tier": "uncommon",
					"fact": "Anonymous 4chan and 8chan posts starting in 2017 sparked a sprawling conspiracy movement; forensic linguists pointed toward several probable authors.",
					"source": "https://en.wikipedia.org/wiki/QAnon"
				},
				{
					"text": "Saki Sanobashi",
					"aliases": ["go for a punch"],
					"tier": "uncommon",
					"fact": "An alleged lost 1980s anime searched for by lost-media hunters since a 2015 4chan post; most investigators now suspect it never existed.",
					"source": "https://en.wikipedia.org/wiki/Lost_media"
				},
				{
					"text": "Geedis and the Land of Ta",
					"aliases": ["geedis", "land of ta"],
					"tier": "uncommon",
					"fact": "After a comedian found a strange 1981 Geedis enamel pin with no known cartoon behind it, Reddit sleuths traced the sticker sheet to illustrator Sam Petrucci.",
					"source": "https://en.wikipedia.org/wiki/Geedis"
				},
				{
					"text": "Everyone Knows That (Ulterior Motives)",
					"aliases": [
						"everyone knows that",
						"ulterior motives",
						"ekt"
					],
					"tier": "uncommon",
					"fact": "A mysterious 17-second 1980s synth-pop snippet uploaded to WatZatSong in 2021 sparked a massive lost-wave hunt before being identified in April 2024.",
					"source": "https://en.wikipedia.org/wiki/Ulterior_Motives_(song)"
				},
				{
					"text": "973-eht-namuh-973",
					"aliases": ["973 eht namuh"],
					"tier": "rare",
					"fact": "A labyrinthine website of cryptic paintings, numbers, and symbols that baffled internet explorers for years before being tied to British artist David Denison.",
					"source": "https://en.wikipedia.org/wiki/973-eht-namuh-973"
				},
				{
					"text": "Markovian Parallax Denigrate",
					"aliases": ["markovian"],
					"tier": "rare",
					"fact": "Hundreds of eerie, gibberish-like messages posted to Usenet in August 1996 remain one of the earliest unsolved text anomalies on the internet.",
					"source": "https://en.wikipedia.org/wiki/Markovian_Parallax_Denigrate"
				},
				{
					"text": "Unfavorable Semicircle",
					"aliases": ["unfavourable semicircle"],
					"tier": "rare",
					"fact": "A YouTube channel uploaded tens of thousands of ultra-short pixelated videos with bizarre zodiac names before YouTube suspended it in 2016.",
					"source": "https://en.wikipedia.org/wiki/Unfavorable_Semicircle"
				},
				{
					"text": "Clockman (Pinwheel short)",
					"aliases": ["clockman"],
					"tier": "rare",
					"fact": "A half-remembered 1980s Nickelodeon animated short hunted by lost-media fans for six years was finally rediscovered in 2017 as Czech cartoon O panu Prokoukovi.",
					"source": "https://en.wikipedia.org/wiki/Lost_media"
				},
				{
					"text": "Lake City Quiet Pills",
					"aliases": ["lcqp"],
					"tier": "rare",
					"fact": "Hidden HTML messages embedded in an old image-hosting site belonging to a deceased Reddit user sparked wild theories about covert mercenaries.",
					"source": "https://en.wikipedia.org/wiki/List_of_Internet_phenomena"
				},
				{
					"text": "Erratas",
					"aliases": ["erratas mystery"],
					"tier": "rare",
					"fact": "An eerie YouTube and music rabbit hole claiming a secret HR algorithm fired anyone who searched the word—later revealed as an elaborate art-music ARG.",
					"source": "https://en.wikipedia.org/wiki/Alternate_reality_game"
				},
				{
					"text": "Publius Enigma",
					"aliases": ["publius"],
					"tier": "rare",
					"fact": "In 1994, a Usenet poster named Publius launched an online riddle tied to Pink Floyd's The Division Bell, even flashing ENIGMA PUBLIUS at a live concert.",
					"source": "https://en.wikipedia.org/wiki/Publius_Enigma"
				},
				{
					"text": "Max Headroom broadcast mystery",
					"aliases": ["max headroom"],
					"tier": "rare",
					"fact": "Online sleuths spent decades investigating who hijacked two Chicago TV stations in 1987 wearing a rubber Max Headroom mask, with no arrest ever made.",
					"source": "https://en.wikipedia.org/wiki/Max_Headroom_signal_hijacking"
				},
				{
					"text": "Local 58",
					"aliases": ["local58"],
					"tier": "rare",
					"fact": "Kris Straub's eerie public-access TV YouTube series pioneered the entire analog horror genre on the internet starting in 2015.",
					"source": "https://en.wikipedia.org/wiki/Local_58"
				},
				{
					"text": "YAYVIDEOGAMES",
					"aliases": ["ubisoft goes steamworks bye bye"],
					"tier": "deep",
					"fact": "A Reddit account suddenly spammed hundreds of identical cryptic comments about Ubisoft DRM in 2015 before investigators pieced together a poignant human story.",
					"source": "https://en.wikipedia.org/wiki/Reddit"
				},
				{
					"text": "Pronunciation Book",
					"aliases": [
						"pronunciation book",
						"77 days",
						"pronunciation book 77 days"
					],
					"tier": "deep",
					"fact": "A normal YouTube channel that taught word pronunciation for years suddenly began a dramatic 77-day countdown that revealed an online sci-fi news project.",
					"source": "https://en.wikipedia.org/wiki/Pronunciation_Book"
				},
				{
					"text": "The Wyoming Incident",
					"aliases": ["wyoming incident"],
					"tier": "deep",
					"fact": "A 2006 internet hoax about a creepy 1980s local TV hijacking in Wyoming that predated modern analog horror by a decade.",
					"source": "https://en.wikipedia.org/wiki/Analog_horror"
				},
				{
					"text": "Kanye Quest 3030",
					"aliases": ["kanye quest"],
					"tier": "deep",
					"fact": "A bizarre 2013 hip-hop RPG Maker game hid a secret text adventure called Ascension that players uncovered two years after release.",
					"source": "https://en.wikipedia.org/wiki/Kanye_Quest_3030"
				},
				{
					"text": "Oct282011.com",
					"aliases": ["oct282011"],
					"tier": "deep",
					"fact": "An anonymous website counted down toward October 28, 2011, with cryptic clues, drawing huge forum speculation before revealing a viral promotion.",
					"source": "https://en.wikipedia.org/wiki/Alternate_reality_game"
				},
				{
					"text": "I Love Bees",
					"aliases": ["ilovebees"],
					"tier": "deep",
					"fact": "In 2004, a seemingly hacked beekeeping website sent real people running to ringing payphones across the US in a landmark Halo 2 alternate reality game.",
					"source": "https://en.wikipedia.org/wiki/I_Love_Bees"
				},
				{
					"text": "Jeff the Killer original photo",
					"aliases": ["jeff the killer"],
					"tier": "deep",
					"fact": "Online sleuths spent over a decade hunting for the unedited early-2000s Japanese forum photo that became one of the internet's most famous edited faces.",
					"source": "https://en.wikipedia.org/wiki/Creepypasta"
				}
			]
		},
		{
			"id": "famous-brands-origins",
			"prompt": "Name a famous brand that started out making something totally different",
			"category": "Hidden Origins",
			"answers": [
				{
					"text": "Nintendo",
					"aliases": ["nintendo playing cards"],
					"tier": "common",
					"fact": "Founded in Kyoto in 1889—the same year the Eiffel Tower opened—Nintendo spent decades making handmade hanafuda playing cards before entering video games.",
					"source": "https://en.wikipedia.org/wiki/Nintendo"
				},
				{
					"text": "Nokia",
					"aliases": ["nokia paper mill"],
					"tier": "common",
					"fact": "Before making indestructible mobile phones, Nokia began in 1865 as a Finnish wood-pulp paper mill and later manufactured rubber boots and car tires.",
					"source": "https://en.wikipedia.org/wiki/Nokia"
				},
				{
					"text": "Samsung",
					"aliases": ["samsung trading"],
					"tier": "common",
					"fact": "Lee Byung-chul founded Samsung in 1938 as a small Korean trading store exporting dried fish, local groceries, and handmade noodles.",
					"source": "https://en.wikipedia.org/wiki/Samsung"
				},
				{
					"text": "Lamborghini",
					"aliases": ["lamborghini tractors"],
					"tier": "common",
					"fact": "Ferruccio Lamborghini built a fortune after WWII converting surplus military vehicles into agricultural tractors long before launching supercars in 1963.",
					"source": "https://en.wikipedia.org/wiki/Lamborghini"
				},
				{
					"text": "Netflix",
					"aliases": ["netflix dvd"],
					"tier": "common",
					"fact": "Launched in 1997 as a mail-order DVD rental service in red envelopes, shipping over five billion discs before retiring DVDs in 2023.",
					"source": "https://en.wikipedia.org/wiki/Netflix"
				},
				{
					"text": "Amazon",
					"aliases": ["cadabra", "amazon books"],
					"tier": "common",
					"fact": "Started in Jeff Bezos's Bellevue garage in 1994 strictly as an online bookstore—originally incorporated under the name Cadabra.",
					"source": "https://en.wikipedia.org/wiki/Amazon_(company)"
				},
				{
					"text": "Lego",
					"aliases": ["ole kirk kristiansen"],
					"tier": "common",
					"fact": "Danish carpenter Ole Kirk Kristiansen opened his workshop in 1932 crafting wooden stepladders, ironing boards, and wooden pull-along ducks.",
					"source": "https://en.wikipedia.org/wiki/Lego"
				},
				{
					"text": "Michelin",
					"aliases": ["michelin guide", "michelin star"],
					"tier": "uncommon",
					"fact": "Started making rubber bicycle and car tires in 1889, then launched its fine-dining restaurant guide in 1900 simply to encourage French motorists to wear out tires traveling.",
					"source": "https://en.wikipedia.org/wiki/Michelin"
				},
				{
					"text": "Toyota",
					"aliases": ["toyoda automatic loom"],
					"tier": "uncommon",
					"fact": "Sakichi Toyoda built automated cotton weaving looms in Japan before his son Kiichiro used patent sale money to launch Toyota Motor in 1937.",
					"source": "https://en.wikipedia.org/wiki/Toyota"
				},
				{
					"text": "Peugeot",
					"aliases": ["peugeot pepper mills"],
					"tier": "uncommon",
					"fact": "Before building automobiles, the French family company started in 1810 making steel saw blades, corset stays, coffee grinders, and iconic pepper mills.",
					"source": "https://en.wikipedia.org/wiki/Peugeot"
				},
				{
					"text": "Suzuki",
					"aliases": ["suzuki loom works"],
					"tier": "uncommon",
					"fact": "Michio Suzuki founded Suzuki Loom Works in 1909 to weave silk fabrics and didn't build motorized bicycles until after WWII.",
					"source": "https://en.wikipedia.org/wiki/Suzuki"
				},
				{
					"text": "Yamaha",
					"aliases": ["nippon gakki"],
					"tier": "uncommon",
					"fact": "Torakusu Yamaha started repairing broken reed organs in 1887; the motorcycle company's tuning-fork logo still honors its musical instrument roots.",
					"source": "https://en.wikipedia.org/wiki/Yamaha_Corporation"
				},
				{
					"text": "Tiffany & Co.",
					"aliases": ["tiffany", "tiffany and co"],
					"tier": "uncommon",
					"fact": "Charles Lewis Tiffany opened his first New York store in 1837 selling fancy stationery, porcelain, and umbrellas—not diamond engagement rings.",
					"source": "https://en.wikipedia.org/wiki/Tiffany_%26_Co."
				},
				{
					"text": "Colgate",
					"aliases": ["colgate palmolive"],
					"tier": "uncommon",
					"fact": "William Colgate founded his New York shop in 1806 selling starch, laundry soap, and tallow candles—nearly 70 years before introducing toothpaste.",
					"source": "https://en.wikipedia.org/wiki/Colgate-Palmolive"
				},
				{
					"text": "Wrigley",
					"aliases": ["wrigley gum"],
					"tier": "uncommon",
					"fact": "William Wrigley Jr. sold scouring soap and baking powder in 1891, giving away free chewing gum as a bonus until customers wanted only the gum.",
					"source": "https://en.wikipedia.org/wiki/Wrigley_Company"
				},
				{
					"text": "IBM",
					"aliases": ["ctr", "computing tabulating recording"],
					"tier": "uncommon",
					"fact": "Before becoming a computing giant, IBM's 1911 predecessor built mechanical meat slicers, cheese slicers, industrial scales, and employee time clocks.",
					"source": "https://en.wikipedia.org/wiki/IBM"
				},
				{
					"text": "3M",
					"aliases": ["minnesota mining and manufacturing"],
					"tier": "rare",
					"fact": "Founded in 1902 as Minnesota Mining and Manufacturing to mine abrasive rock for grinding wheels—the rock turned out low-grade, so they pivoted to sandpaper.",
					"source": "https://en.wikipedia.org/wiki/3M"
				},
				{
					"text": "Hasbro",
					"aliases": ["hassenfeld brothers"],
					"tier": "rare",
					"fact": "The Hassenfeld brothers started in 1923 selling textile remnants, hat liners, and cloth-covered pencil boxes before hitting gold with Mr. Potato Head.",
					"source": "https://en.wikipedia.org/wiki/Hasbro"
				},
				{
					"text": "Avon",
					"aliases": ["california perfume company"],
					"tier": "rare",
					"fact": "Founder David McConnell started as a door-to-door book salesman in 1886 who offered free perfume vials to buyers—until the perfume outsold the books.",
					"source": "https://en.wikipedia.org/wiki/Avon_Products"
				},
				{
					"text": "American Express",
					"aliases": ["amex"],
					"tier": "rare",
					"fact": "Founded in 1850 as an express freight and stagecoach delivery rival to the US Post Office, more than a century before its first charge card.",
					"source": "https://en.wikipedia.org/wiki/American_Express"
				},
				{
					"text": "Listerine",
					"aliases": ["lambert pharmacal"],
					"tier": "rare",
					"fact": "Formulated in 1879 as a surgical antiseptic and later marketed as a floor cleaner and dandruff remedy before popularizing the word halitosis in the 1920s.",
					"source": "https://en.wikipedia.org/wiki/Listerine"
				},
				{
					"text": "Slack",
					"aliases": ["tiny speck", "glitch game"],
					"tier": "rare",
					"fact": "Stewart Butterfield's team built Slack purely as an internal chat tool while trying to develop a quirky multiplayer online game called Glitch.",
					"source": "https://en.wikipedia.org/wiki/Slack_(software)"
				},
				{
					"text": "Instagram",
					"aliases": ["burbn"],
					"tier": "rare",
					"fact": "Originally launched as Burbn, a cluttered Foursquare-style check-in app for bourbon lovers, before its founders stripped everything away except photo sharing.",
					"source": "https://en.wikipedia.org/wiki/Instagram"
				},
				{
					"text": "YouTube",
					"aliases": ["tune in hook up"],
					"tier": "rare",
					"fact": "Registered on Valentine's Day 2005, YouTube was originally pitched as a video dating site before users started uploading zoo trips and everyday clips.",
					"source": "https://en.wikipedia.org/wiki/YouTube"
				},
				{
					"text": "Twitter",
					"aliases": ["odeo"],
					"tier": "rare",
					"fact": "Born during a 2006 hackathon at Odeo, a failing podcasting startup that needed a new direction after Apple added podcasts to iTunes.",
					"source": "https://en.wikipedia.org/wiki/Twitter"
				},
				{
					"text": "DuPont",
					"aliases": ["du pont gunpowder"],
					"tier": "deep",
					"fact": "Founded along Delaware's Brandywine Creek in 1802 as a black gunpowder mill before expanding into nylon, Teflon, and Kevlar a century later.",
					"source": "https://en.wikipedia.org/wiki/DuPont"
				},
				{
					"text": "Sega",
					"aliases": ["service games"],
					"tier": "deep",
					"fact": "Short for Service Games, Sega started in Hawaii in 1940 installing coin-operated jukeboxes and slot machines on US military bases.",
					"source": "https://en.wikipedia.org/wiki/Sega"
				},
				{
					"text": "Sharp",
					"aliases": [
						"sharp",
						"ever sharp pencil",
						"sharp corporation",
						"ever-sharp"
					],
					"tier": "deep",
					"fact": "Japanese electronics giant Sharp takes its name from founder Tokuji Hayakawa's 1915 invention: the Ever-Sharp mechanical pencil.",
					"source": "https://en.wikipedia.org/wiki/Sharp_Corporation"
				},
				{
					"text": "Marriott",
					"aliases": ["hot shoppes", "marriott root beer"],
					"tier": "deep",
					"fact": "J. Willard Marriott opened his first business in Washington, D.C., in 1927 as a nine-stool A&W root beer stand before opening his first motor hotel in 1957.",
					"source": "https://en.wikipedia.org/wiki/Marriott_International"
				},
				{
					"text": "Abercrombie & Fitch",
					"aliases": ["abercrombie", "abercrombie and fitch"],
					"tier": "deep",
					"fact": "Founded in 1892 as a luxury wilderness outfitter that supplied expedition tents and safari gear to Theodore Roosevelt, Ernest Hemingway, and Amelia Earhart.",
					"source": "https://en.wikipedia.org/wiki/Abercrombie_%26_Fitch"
				},
				{
					"text": "Shell",
					"aliases": ["royal dutch shell", "marcus samuel"],
					"tier": "deep",
					"fact": "Before becoming an energy giant, Marcus Samuel opened a London curio shop in 1833 importing decorative seashells from Asia—still featured on its logo.",
					"source": "https://en.wikipedia.org/wiki/Shell_plc"
				},
				{
					"text": "Taito",
					"aliases": ["taito vodka"],
					"tier": "deep",
					"fact": "Long before creating Space Invaders in 1978, Taito was founded in Tokyo in 1953 importing vending machines and distilling Japan's first domestic vodka.",
					"source": "https://en.wikipedia.org/wiki/Taito"
				}
			]
		}
	]
};
// src/lib/content.ts
var VALID_TIERS = /* @__PURE__ */ new Set([
	"common",
	"uncommon",
	"rare",
	"deep"
]);
function isValidAnswer(entry) {
	if (!entry || typeof entry !== "object") return false;
	const a = entry;
	if (typeof a.text !== "string" || a.text.trim().length === 0) return false;
	if (typeof a.tier !== "string" || !VALID_TIERS.has(a.tier)) return false;
	if (typeof a.fact !== "string" || a.fact.trim().length === 0) return false;
	if (typeof a.source !== "string" || a.source.trim().length === 0) return false;
	if (a.aliases !== void 0 && !Array.isArray(a.aliases)) return false;
	if (a.keywords !== void 0 && !Array.isArray(a.keywords)) return false;
	return true;
}
function validateContentFile(raw) {
	if (!raw || typeof raw !== "object") {
		console.warn("[Rabbit Hole] Invalid content file root.");
		return {
			version: 1,
			status: "draft",
			prompts: []
		};
	}
	const obj = raw;
	const version = typeof obj.version === "number" ? obj.version : 1;
	const status = obj.status === "verified" ? "verified" : "draft";
	const rawPrompts = Array.isArray(obj.prompts) ? obj.prompts : [];
	const validPrompts = [];
	for (const item of rawPrompts) {
		if (!item || typeof item !== "object") {
			console.warn("[Rabbit Hole] Skipping invalid prompt object:", item);
			continue;
		}
		const p = item;
		if (typeof p.id !== "string" || !p.id.trim() || typeof p.prompt !== "string" || !p.prompt.trim() || typeof p.category !== "string" || !Array.isArray(p.answers)) {
			console.warn("[Rabbit Hole] Skipping malformed prompt:", p);
			continue;
		}
		const validAnswers = [];
		for (const ans of p.answers) if (isValidAnswer(ans)) validAnswers.push({
			text: ans.text,
			aliases: ans.aliases?.filter((s) => typeof s === "string"),
			keywords: ans.keywords?.filter((kwSet) => Array.isArray(kwSet) && kwSet.every((k) => typeof k === "string")),
			tier: ans.tier,
			fact: ans.fact,
			source: ans.source
		});
		else console.warn(`[Rabbit Hole] Skipping invalid answer in prompt "${p.id}":`, ans);
		if (validAnswers.length > 0) validPrompts.push({
			id: p.id,
			prompt: p.prompt,
			category: p.category,
			answers: validAnswers
		});
		else console.warn(`[Rabbit Hole] Skipping prompt "${p.id}" with 0 valid answers.`);
	}
	return {
		version,
		status,
		prompts: validPrompts
	};
}
var cachedContent = null;
function getApprovedContent() {
	if (!cachedContent) cachedContent = validateContentFile(prompts_default);
	return cachedContent;
}
// src/App.tsx
function App() {
	const todayDateKey = (0, import_react.useMemo)(() => getLocalDateKey(/* @__PURE__ */ new Date()), []);
	const fileNumber = (0, import_react.useMemo)(() => getFileNumber(/* @__PURE__ */ new Date()), []);
	const content = (0, import_react.useMemo)(() => getApprovedContent(), []);
	const dailyPrompts = (0, import_react.useMemo)(() => getDailyPrompts(content.prompts, fileNumber, 8), [content.prompts, fileNumber]);
	const [stats, setStats] = (0, import_react.useState)(() => loadPlayerStats());
	const [completedToday, setCompletedToday] = (0, import_react.useState)(() => loadDailyResult(todayDateKey));
	const [practiceResult, setPracticeResult] = (0, import_react.useState)(null);
	const [isPracticeMode, setIsPracticeMode] = (0, import_react.useState)(false);
	const [muted, setMuted] = (0, import_react.useState)(() => loadMutedPreference());
	const [howToPlayOpen, setHowToPlayOpen] = (0, import_react.useState)(false);
	const [stage, setStage] = (0, import_react.useState)(() => {
		if (loadDailyResult(todayDateKey)) return "end";
		if (typeof window !== "undefined" && new URLSearchParams(window.location.search).get("autostart") === "1") return "prompt";
		return "home";
	});
	const [currentPromptIndex, setCurrentPromptIndex] = (0, import_react.useState)(0);
	const [roundResults, setRoundResults] = (0, import_react.useState)([]);
	const [totalFeet, setTotalFeet] = (0, import_react.useState)(0);
	const [rabbitPose, setRabbitPose] = (0, import_react.useState)("idle");
	const [showDirtBurst, setShowDirtBurst] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		if (stage === "home") document.body.dataset.state = "title";
		else if (stage === "prompt" || stage === "reveal") document.body.dataset.state = "playing";
		else document.body.dataset.state = "gameover";
	}, [stage]);
	const triggerSoundHook = (0, import_react.useCallback)((_event) => {
		if (muted) return;
	}, [muted]);
	const handleToggleMute = () => {
		const next = !muted;
		setMuted(next);
		saveMutedPreference(next);
	};
	const handleStartDigging = (0, import_react.useCallback)(() => {
		if (completedToday) {
			setStage("end");
			return;
		}
		setIsPracticeMode(false);
		setPracticeResult(null);
		setCurrentPromptIndex(0);
		setRoundResults([]);
		setTotalFeet(0);
		setRabbitPose("idle");
		setShowDirtBurst(false);
		setStage("prompt");
		triggerSoundHook("dig");
	}, [completedToday, triggerSoundHook]);
	const handleReplayPractice = (0, import_react.useCallback)(() => {
		setIsPracticeMode(true);
		setPracticeResult(null);
		setCurrentPromptIndex(0);
		setRoundResults([]);
		setTotalFeet(0);
		setRabbitPose("idle");
		setShowDirtBurst(false);
		setStage("prompt");
		triggerSoundHook("dig");
	}, [triggerSoundHook]);
	const handlePromptResolved = (0, import_react.useCallback)(({ playerInput, matchedAnswer, timedOut }) => {
		const currentPrompt = dailyPrompts[currentPromptIndex];
		if (!currentPrompt) return;
		const tier = matchedAnswer ? matchedAnswer.tier : "miss";
		const feet = getFeetForTier(tier);
		if (!matchedAnswer && playerInput.trim().length > 0) savePendingSuggestion(currentPrompt.id, playerInput, todayDateKey);
		recordAnswerTelemetry({
			promptId: currentPrompt.id,
			promptText: currentPrompt.prompt,
			category: currentPrompt.category,
			inputText: playerInput,
			matchedAnswerText: matchedAnswer ? matchedAnswer.text : null,
			tier,
			feet
		});
		const newResult = {
			promptId: currentPrompt.id,
			promptText: currentPrompt.prompt,
			playerInput,
			matchedAnswer,
			tier,
			feet,
			timedOut
		};
		const nextTotalFeet = totalFeet + feet;
		setRoundResults((prev) => [...prev, newResult]);
		setTotalFeet(nextTotalFeet);
		setStage("reveal");
		if (feet > 0) {
			setRabbitPose("falling");
			setShowDirtBurst(false);
			triggerSoundHook("land");
			window.setTimeout(() => {
				setRabbitPose("landed");
				if (tier === "deep") setShowDirtBurst(true);
			}, 320);
		} else {
			setRabbitPose("idle");
			setShowDirtBurst(false);
			triggerSoundHook("miss");
		}
	}, [
		currentPromptIndex,
		dailyPrompts,
		todayDateKey,
		totalFeet,
		triggerSoundHook
	]);
	const handleNextAfterReveal = () => {
		const nextIdx = currentPromptIndex + 1;
		if (nextIdx >= dailyPrompts.length) {
			const finalLayer = getDepthLayer(totalFeet);
			const dailyRes = {
				fileNumber,
				dateKey: todayDateKey,
				results: roundResults,
				totalFeet,
				layer: finalLayer
			};
			if (isPracticeMode && completedToday) setPracticeResult(dailyRes);
			else {
				const updatedStats = recordCompletedRound(dailyRes);
				setStats(updatedStats);
				setCompletedToday(dailyRes);
			}
			setRabbitPose("idle");
			setShowDirtBurst(false);
			setStage("end");
		} else {
			setCurrentPromptIndex(nextIdx);
			setRabbitPose("idle");
			setShowDirtBurst(false);
			setStage("prompt");
		}
	};
	const currentPrompt = dailyPrompts[currentPromptIndex];
	const latestPromptResult = roundResults[roundResults.length - 1];
	const displayedEndResult = practiceResult ?? completedToday;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-screen bg-[#21150D] text-[#F4EBD9] flex flex-col items-center px-4 py-5",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "w-full max-w-[480px] flex-1 flex flex-col justify-between",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
					className: "flex items-center justify-between gap-2 border-b-2 border-[#5C3D24] pb-3 mb-5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
						href: "./",
						className: "text-left font-pixel text-xs sm:text-base tracking-tight text-[#F4EBD9] hover:text-[#E6B85C] whitespace-nowrap shrink-0",
						children: "RABBIT HOLE"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2 sm:gap-3 shrink-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "font-pixel text-[10px] sm:text-[11px] text-[#E6B85C] tabular-nums whitespace-nowrap",
							children: ["File #", fileNumber]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: handleToggleMute,
							"aria-label": muted ? "Unmute sound" : "Mute sound",
							"aria-pressed": !muted,
							className: "min-h-[40px] border-2 border-[#1A1612] bg-[#362213] px-2.5 py-1 font-pixel text-[9px] text-[#F4EBD9] hover:bg-[#442C1A] cursor-pointer whitespace-nowrap",
							children: muted ? "SOUND: OFF" : "SOUND: ON"
						})]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
					className: "flex-1 flex flex-col",
					children: [
						stage === "home" && !completedToday && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-5 my-auto",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "border-2 border-[#1A1612] bg-[#F4EBD9] p-5 text-[#1A1612] shadow-[4px_4px_0px_#1A1612] text-center",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "inline-block border-2 border-[#1A1612] bg-[#362213] px-3 py-1 font-pixel text-[11px] text-[#E6B85C] mb-4 tabular-nums",
										children: ["File #", fileNumber]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "flex justify-center mb-3",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "border-2 border-[#1A1612] bg-[#362213] p-3",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Rabbit, {
												pose: "idle",
												size: 64
											})
										})
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
										className: "font-pixel text-xl sm:text-2xl text-[#1A1612] tracking-tight mb-2",
										children: "RABBIT HOLE"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-base font-bold text-[#5C3D24] mb-5",
										children: "How deep does your knowledge go?"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-sm text-[#1A1612] leading-relaxed mb-5",
										children: "8 declassified prompts. Any right answer counts—but rarer answers drop your rabbit deeper down the shaft. Every answer comes with a verified receipt."
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										"data-start": "true",
										onClick: handleStartDigging,
										className: "w-full min-h-[52px] border-2 border-[#1A1612] bg-[#C0392B] px-6 py-3.5 font-pixel text-sm text-[#F4EBD9] shadow-[4px_4px_0px_#1A1612] hover:bg-[#A52F23] active:translate-y-0.5 cursor-pointer whitespace-nowrap",
										children: "Start digging"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "mt-4 flex items-center justify-between border-t border-[#D4C5A9] pt-3 text-xs",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: () => setHowToPlayOpen(true),
											className: "min-h-[44px] px-2 font-bold text-[#96281B] underline hover:text-[#1A1612] cursor-pointer whitespace-nowrap",
											children: "How to play"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "font-pixel text-[10px] text-[#1A1612] tabular-nums",
											children: ["Streak: ", stats.currentStreak]
										})]
									})
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AdSlot, { id: "home-below-button" })]
						}),
						(stage === "prompt" || stage === "reveal") && currentPrompt && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-4",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tunnel, {
								totalFeet,
								pose: rabbitPose,
								showDirtBurst
							}), stage === "prompt" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PromptCard, {
								prompt: currentPrompt,
								promptIndex: currentPromptIndex,
								todayDateKey,
								onResolved: handlePromptResolved
							}, currentPrompt.id) : latestPromptResult && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Reveal, {
								prompt: currentPrompt,
								promptIndex: currentPromptIndex,
								result: latestPromptResult,
								onNext: handleNextAfterReveal
							})]
						}),
						stage === "end" && displayedEndResult && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EndScreen, {
							result: displayedEndResult,
							stats,
							onReplayPractice: handleReplayPractice,
							isPracticeRun: Boolean(practiceResult)
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("footer", {
					className: "mt-8 border-t-2 border-[#5C3D24] pt-3 flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 text-xs text-[#D4C5A9]",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
							href: "./about.html",
							className: "min-h-[44px] inline-flex items-center px-1.5 hover:text-[#F4EBD9] hover:underline whitespace-nowrap",
							children: "About"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							"aria-hidden": "true",
							children: "·"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
							href: "./privacy.html",
							className: "min-h-[44px] inline-flex items-center px-1.5 hover:text-[#F4EBD9] hover:underline whitespace-nowrap",
							children: "Privacy"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							"aria-hidden": "true",
							children: "·"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
							href: "./contact.html",
							className: "min-h-[44px] inline-flex items-center px-1.5 hover:text-[#F4EBD9] hover:underline whitespace-nowrap",
							children: "Contact"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							"aria-hidden": "true",
							children: "·"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => setHowToPlayOpen(true),
							className: "min-h-[44px] inline-flex items-center px-1.5 hover:text-[#F4EBD9] hover:underline cursor-pointer whitespace-nowrap",
							children: "How to play"
						})
					]
				})
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HowToPlayModal, {
			isOpen: howToPlayOpen,
			onClose: () => setHowToPlayOpen(false)
		})]
	});
}
// src/main.tsx
(0, import_client.createRoot)(document.getElementById("root")).render(/* @__PURE__ */ (0, import_jsx_runtime.jsx)(App, {}));
