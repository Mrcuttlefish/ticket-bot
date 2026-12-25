import { aa as getContext, ag as head, a9 as escape_html, aj as spread_props, ah as attr, a7 as attr_class, S as derived, ad as ensure_array_like, af as stringify, ak as bind_props } from '../../../../../../chunks/index.js-NLYGLmrE.js';
import { c as canOpen } from '../../../../../../chunks/pages.js-BkF1MJyG.js';
import { a as run } from '../../../../../../chunks/root.js-CICqcBMU.js';
import { m as ms } from '../../../../_layout.server.js-cchXFUmt.js';
import { e as emoji } from '../_page.svelte.js-YkmjgEEz.js';
import '../../../../../../chunks/exports.js-CIIDrYLb.js';
import '../../../../../../chunks/utils2.js-ejsMtG81.js';
import '../../../../../../chunks/utils.js--kR9Fcle.js';
import '../../../../../../chunks/state.svelte.js-DSTqzqhW.js';
import { S as Section, R as Required } from '../../../../../../chunks/Section.js-C-kG8SUC.js';
import { H as Hint } from '../../../../../../chunks/Hint.js-B3ipMhPI.js';
import { q as questionsState } from '../../../../../../chunks/state2.svelte.js-BsbCJPjv.js';
import { d as durationToInput, c as closedChannelToForm, a as creatorRolesToForm, b as automationsToForm, w as workingHoursToForm, U as UnsavedChanges, S as SectionNav, F as Field, C as Check, W as WorkingHours, e as SaveBar, B as BUTTON_STYLES, R as RoleSelect, t as trackChanges, o as override, f as CREATOR_ROLE_EVENTS } from '../../../../../../chunks/WorkingHours.js-DcQMdV8R.js';
import { P as PageHeader } from '../../../../../../chunks/PageHeader.js-CLYihpZU.js';
import { C as CATEGORY_SECTIONS } from '../../../../../../chunks/settings.js-BUsfVgop.js';
import { D as DiscordPreview, o as openingMessagePreview, a as openingButtons, c as closedMessagePreview } from '../../../../../../chunks/DiscordPreview.js-CPwS2rAy.js';
import '../../../../../../chunks/uneval.js-7Jtky0YJ.js';
import '../../../../../../chunks/permissions.js-Dc2ITe55.js';
import '../../../../../../index.js-BNtEo0bU.js';
import '../../../../../../chunks/server.js-DtCli5Nu.js';
import '../../../../../../chunks/index2.js-DH9RKYtd.js';
import '../../../../../../chunks/internal2.js-Qw1dsHQJ.js';
import '../../../../../../chunks/i18n.js-moWVPshl.js';
import '../../../../../../chunks/stores.js-CdA9t3Kh.js';
import '../../../../../../chunks/Notice.js-C7JIj7hC.js';
import '../../../../../../chunks/HelpText.js-CJbHUXoR.js';
import '../../../../../../chunks/markdown.js-BIjQnf0a.js';

/**!
 * Sortable 1.15.7
 * @author	RubaXa   <trash@rubaxa.org>
 * @author	owenm    <owen23355@gmail.com>
 * @license MIT
 */
function _defineProperty(e, r, t) {
  return (r = _toPropertyKey(r)) in e ? Object.defineProperty(e, r, {
    value: t,
    enumerable: true,
    configurable: true,
    writable: true
  }) : e[r] = t, e;
}
function _extends() {
  return _extends = Object.assign ? Object.assign.bind() : function (n) {
    for (var e = 1; e < arguments.length; e++) {
      var t = arguments[e];
      for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]);
    }
    return n;
  }, _extends.apply(null, arguments);
}
function ownKeys(e, r) {
  var t = Object.keys(e);
  if (Object.getOwnPropertySymbols) {
    var o = Object.getOwnPropertySymbols(e);
    r && (o = o.filter(function (r) {
      return Object.getOwnPropertyDescriptor(e, r).enumerable;
    })), t.push.apply(t, o);
  }
  return t;
}
function _objectSpread2(e) {
  for (var r = 1; r < arguments.length; r++) {
    var t = null != arguments[r] ? arguments[r] : {};
    r % 2 ? ownKeys(Object(t), true).forEach(function (r) {
      _defineProperty(e, r, t[r]);
    }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(t)) : ownKeys(Object(t)).forEach(function (r) {
      Object.defineProperty(e, r, Object.getOwnPropertyDescriptor(t, r));
    });
  }
  return e;
}
function _objectWithoutProperties(e, t) {
  if (null == e) return {};
  var o,
    r,
    i = _objectWithoutPropertiesLoose(e, t);
  if (Object.getOwnPropertySymbols) {
    var n = Object.getOwnPropertySymbols(e);
    for (r = 0; r < n.length; r++) o = n[r], -1 === t.indexOf(o) && {}.propertyIsEnumerable.call(e, o) && (i[o] = e[o]);
  }
  return i;
}
function _objectWithoutPropertiesLoose(r, e) {
  if (null == r) return {};
  var t = {};
  for (var n in r) if ({}.hasOwnProperty.call(r, n)) {
    if (-1 !== e.indexOf(n)) continue;
    t[n] = r[n];
  }
  return t;
}
function _toPrimitive(t, r) {
  if ("object" != typeof t || !t) return t;
  var e = t[Symbol.toPrimitive];
  if (void 0 !== e) {
    var i = e.call(t, r);
    if ("object" != typeof i) return i;
    throw new TypeError("@@toPrimitive must return a primitive value.");
  }
  return ("string" === r ? String : Number)(t);
}
function _toPropertyKey(t) {
  var i = _toPrimitive(t, "string");
  return "symbol" == typeof i ? i : i + "";
}
function _typeof(o) {
  "@babel/helpers - typeof";

  return _typeof = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function (o) {
    return typeof o;
  } : function (o) {
    return o && "function" == typeof Symbol && o.constructor === Symbol && o !== Symbol.prototype ? "symbol" : typeof o;
  }, _typeof(o);
}

var version = "1.15.7";

function userAgent(pattern) {
  if (typeof window !== 'undefined' && window.navigator) {
    return !! /*@__PURE__*/navigator.userAgent.match(pattern);
  }
}
var IE11OrLess = userAgent(/(?:Trident.*rv[ :]?11\.|msie|iemobile|Windows Phone)/i);
var Edge = userAgent(/Edge/i);
var FireFox = userAgent(/firefox/i);
var Safari = userAgent(/safari/i) && !userAgent(/chrome/i) && !userAgent(/android/i);
var IOS = userAgent(/iP(ad|od|hone)/i);
var ChromeForAndroid = userAgent(/chrome/i) && userAgent(/android/i);

var captureMode = {
  capture: false,
  passive: false
};
function on(el, event, fn) {
  el.addEventListener(event, fn, !IE11OrLess && captureMode);
}
function off(el, event, fn) {
  el.removeEventListener(event, fn, !IE11OrLess && captureMode);
}
function matches( /**HTMLElement*/el, /**String*/selector) {
  if (!selector) return;
  selector[0] === '>' && (selector = selector.substring(1));
  if (el) {
    try {
      if (el.matches) {
        return el.matches(selector);
      } else if (el.msMatchesSelector) {
        return el.msMatchesSelector(selector);
      } else if (el.webkitMatchesSelector) {
        return el.webkitMatchesSelector(selector);
      }
    } catch (_) {
      return false;
    }
  }
  return false;
}
function getParentOrHost(el) {
  return el.host && el !== document && el.host.nodeType && el.host !== el ? el.host : el.parentNode;
}
function closest( /**HTMLElement*/el, /**String*/selector, /**HTMLElement*/ctx, includeCTX) {
  if (el) {
    ctx = ctx || document;
    do {
      if (selector != null && (selector[0] === '>' ? el.parentNode === ctx && matches(el, selector) : matches(el, selector)) || includeCTX && el === ctx) {
        return el;
      }
      if (el === ctx) break;
      /* jshint boss:true */
    } while (el = getParentOrHost(el));
  }
  return null;
}
var R_SPACE = /\s+/g;
function toggleClass(el, name, state) {
  if (el && name) {
    if (el.classList) {
      el.classList[state ? 'add' : 'remove'](name);
    } else {
      var className = (' ' + el.className + ' ').replace(R_SPACE, ' ').replace(' ' + name + ' ', ' ');
      el.className = (className + (state ? ' ' + name : '')).replace(R_SPACE, ' ');
    }
  }
}
function css(el, prop, val) {
  var style = el && el.style;
  if (style) {
    if (val === void 0) {
      if (document.defaultView && document.defaultView.getComputedStyle) {
        val = document.defaultView.getComputedStyle(el, '');
      } else if (el.currentStyle) {
        val = el.currentStyle;
      }
      return prop === void 0 ? val : val[prop];
    } else {
      if (!(prop in style) && prop.indexOf('webkit') === -1) {
        prop = '-webkit-' + prop;
      }
      style[prop] = val + (typeof val === 'string' ? '' : 'px');
    }
  }
}
function matrix(el, selfOnly) {
  var appliedTransforms = '';
  if (typeof el === 'string') {
    appliedTransforms = el;
  } else {
    do {
      var transform = css(el, 'transform');
      if (transform && transform !== 'none') {
        appliedTransforms = transform + ' ' + appliedTransforms;
      }
      /* jshint boss:true */
    } while (!selfOnly && (el = el.parentNode));
  }
  var matrixFn = window.DOMMatrix || window.WebKitCSSMatrix || window.CSSMatrix || window.MSCSSMatrix;
  /*jshint -W056 */
  return matrixFn && new matrixFn(appliedTransforms);
}
function find(ctx, tagName, iterator) {
  if (ctx) {
    var list = ctx.getElementsByTagName(tagName),
      i = 0,
      n = list.length;
    if (iterator) {
      for (; i < n; i++) {
        iterator(list[i], i);
      }
    }
    return list;
  }
  return [];
}
function getWindowScrollingElement() {
  var scrollingElement = document.scrollingElement;
  if (scrollingElement) {
    return scrollingElement;
  } else {
    return document.documentElement;
  }
}

/**
 * Returns the "bounding client rect" of given element
 * @param  {HTMLElement} el                       The element whose boundingClientRect is wanted
 * @param  {[Boolean]} relativeToContainingBlock  Whether the rect should be relative to the containing block of (including) the container
 * @param  {[Boolean]} relativeToNonStaticParent  Whether the rect should be relative to the relative parent of (including) the contaienr
 * @param  {[Boolean]} undoScale                  Whether the container's scale() should be undone
 * @param  {[HTMLElement]} container              The parent the element will be placed in
 * @return {Object}                               The boundingClientRect of el, with specified adjustments
 */
function getRect(el, relativeToContainingBlock, relativeToNonStaticParent, undoScale, container) {
  if (!el.getBoundingClientRect && el !== window) return;
  var elRect, top, left, bottom, right, height, width;
  if (el !== window && el.parentNode && el !== getWindowScrollingElement()) {
    elRect = el.getBoundingClientRect();
    top = elRect.top;
    left = elRect.left;
    bottom = elRect.bottom;
    right = elRect.right;
    height = elRect.height;
    width = elRect.width;
  } else {
    top = 0;
    left = 0;
    bottom = window.innerHeight;
    right = window.innerWidth;
    height = window.innerHeight;
    width = window.innerWidth;
  }
  if ((relativeToContainingBlock || relativeToNonStaticParent) && el !== window) {
    // Adjust for translate()
    container = container || el.parentNode;

    // solves #1123 (see: https://stackoverflow.com/a/37953806/6088312)
    // Not needed on <= IE11
    if (!IE11OrLess) {
      do {
        if (container && container.getBoundingClientRect && (css(container, 'transform') !== 'none' || relativeToNonStaticParent && css(container, 'position') !== 'static')) {
          var containerRect = container.getBoundingClientRect();

          // Set relative to edges of padding box of container
          top -= containerRect.top + parseInt(css(container, 'border-top-width'));
          left -= containerRect.left + parseInt(css(container, 'border-left-width'));
          bottom = top + elRect.height;
          right = left + elRect.width;
          break;
        }
        /* jshint boss:true */
      } while (container = container.parentNode);
    }
  }
  if (undoScale && el !== window) {
    // Adjust for scale()
    var elMatrix = matrix(container || el),
      scaleX = elMatrix && elMatrix.a,
      scaleY = elMatrix && elMatrix.d;
    if (elMatrix) {
      top /= scaleY;
      left /= scaleX;
      width /= scaleX;
      height /= scaleY;
      bottom = top + height;
      right = left + width;
    }
  }
  return {
    top: top,
    left: left,
    bottom: bottom,
    right: right,
    width: width,
    height: height
  };
}

/**
 * Checks if a side of an element is scrolled past a side of its parents
 * @param  {HTMLElement}  el           The element who's side being scrolled out of view is in question
 * @param  {String}       elSide       Side of the element in question ('top', 'left', 'right', 'bottom')
 * @param  {String}       parentSide   Side of the parent in question ('top', 'left', 'right', 'bottom')
 * @return {HTMLElement}               The parent scroll element that the el's side is scrolled past, or null if there is no such element
 */
function isScrolledPast(el, elSide, parentSide) {
  var parent = getParentAutoScrollElement(el, true),
    elSideVal = getRect(el)[elSide];

  /* jshint boss:true */
  while (parent) {
    var parentSideVal = getRect(parent)[parentSide],
      visible = void 0;
    {
      visible = elSideVal >= parentSideVal;
    }
    if (!visible) return parent;
    if (parent === getWindowScrollingElement()) break;
    parent = getParentAutoScrollElement(parent, false);
  }
  return false;
}

/**
 * Gets nth child of el, ignoring hidden children, sortable's elements (does not ignore clone if it's visible)
 * and non-draggable elements
 * @param  {HTMLElement} el       The parent element
 * @param  {Number} childNum      The index of the child
 * @param  {Object} options       Parent Sortable's options
 * @return {HTMLElement}          The child at index childNum, or null if not found
 */
function getChild(el, childNum, options, includeDragEl) {
  var currentChild = 0,
    i = 0,
    children = el.children;
  while (i < children.length) {
    if (children[i].style.display !== 'none' && children[i] !== Sortable.ghost && (includeDragEl || children[i] !== Sortable.dragged) && closest(children[i], options.draggable, el, false)) {
      if (currentChild === childNum) {
        return children[i];
      }
      currentChild++;
    }
    i++;
  }
  return null;
}

/**
 * Gets the last child in the el, ignoring ghostEl or invisible elements (clones)
 * @param  {HTMLElement} el       Parent element
 * @param  {selector} selector    Any other elements that should be ignored
 * @return {HTMLElement}          The last child, ignoring ghostEl
 */
function lastChild(el, selector) {
  var last = el.lastElementChild;
  while (last && (last === Sortable.ghost || css(last, 'display') === 'none' || selector && !matches(last, selector))) {
    last = last.previousElementSibling;
  }
  return last || null;
}

/**
 * Returns the index of an element within its parent for a selected set of
 * elements
 * @param  {HTMLElement} el
 * @param  {selector} selector
 * @return {number}
 */
function index(el, selector) {
  var index = 0;
  if (!el || !el.parentNode) {
    return -1;
  }

  /* jshint boss:true */
  while (el = el.previousElementSibling) {
    if (el.nodeName.toUpperCase() !== 'TEMPLATE' && el !== Sortable.clone && (!selector || matches(el, selector))) {
      index++;
    }
  }
  return index;
}

/**
 * Returns the scroll offset of the given element, added with all the scroll offsets of parent elements.
 * The value is returned in real pixels.
 * @param  {HTMLElement} el
 * @return {Array}             Offsets in the format of [left, top]
 */
function getRelativeScrollOffset(el) {
  var offsetLeft = 0,
    offsetTop = 0,
    winScroller = getWindowScrollingElement();
  if (el) {
    do {
      var elMatrix = matrix(el),
        scaleX = elMatrix.a,
        scaleY = elMatrix.d;
      offsetLeft += el.scrollLeft * scaleX;
      offsetTop += el.scrollTop * scaleY;
    } while (el !== winScroller && (el = el.parentNode));
  }
  return [offsetLeft, offsetTop];
}

/**
 * Returns the index of the object within the given array
 * @param  {Array} arr   Array that may or may not hold the object
 * @param  {Object} obj  An object that has a key-value pair unique to and identical to a key-value pair in the object you want to find
 * @return {Number}      The index of the object in the array, or -1
 */
function indexOfObject(arr, obj) {
  for (var i in arr) {
    if (!arr.hasOwnProperty(i)) continue;
    for (var key in obj) {
      if (obj.hasOwnProperty(key) && obj[key] === arr[i][key]) return Number(i);
    }
  }
  return -1;
}
function getParentAutoScrollElement(el, includeSelf) {
  // skip to window
  if (!el || !el.getBoundingClientRect) return getWindowScrollingElement();
  var elem = el;
  var gotSelf = false;
  do {
    // we don't need to get elem css if it isn't even overflowing in the first place (performance)
    if (elem.clientWidth < elem.scrollWidth || elem.clientHeight < elem.scrollHeight) {
      var elemCSS = css(elem);
      if (elem.clientWidth < elem.scrollWidth && (elemCSS.overflowX == 'auto' || elemCSS.overflowX == 'scroll') || elem.clientHeight < elem.scrollHeight && (elemCSS.overflowY == 'auto' || elemCSS.overflowY == 'scroll')) {
        if (!elem.getBoundingClientRect || elem === document.body) return getWindowScrollingElement();
        if (gotSelf || includeSelf) return elem;
        gotSelf = true;
      }
    }
    /* jshint boss:true */
  } while (elem = elem.parentNode);
  return getWindowScrollingElement();
}
function extend(dst, src) {
  if (dst && src) {
    for (var key in src) {
      if (src.hasOwnProperty(key)) {
        dst[key] = src[key];
      }
    }
  }
  return dst;
}
function isRectEqual(rect1, rect2) {
  return Math.round(rect1.top) === Math.round(rect2.top) && Math.round(rect1.left) === Math.round(rect2.left) && Math.round(rect1.height) === Math.round(rect2.height) && Math.round(rect1.width) === Math.round(rect2.width);
}
var _throttleTimeout;
function throttle(callback, ms) {
  return function () {
    if (!_throttleTimeout) {
      var args = arguments,
        _this = this;
      if (args.length === 1) {
        callback.call(_this, args[0]);
      } else {
        callback.apply(_this, args);
      }
      _throttleTimeout = setTimeout(function () {
        _throttleTimeout = void 0;
      }, ms);
    }
  };
}
function cancelThrottle() {
  clearTimeout(_throttleTimeout);
  _throttleTimeout = void 0;
}
function scrollBy(el, x, y) {
  el.scrollLeft += x;
  el.scrollTop += y;
}
function clone(el) {
  var Polymer = window.Polymer;
  var $ = window.jQuery || window.Zepto;
  if (Polymer && Polymer.dom) {
    return Polymer.dom(el).cloneNode(true);
  } else if ($) {
    return $(el).clone(true)[0];
  } else {
    return el.cloneNode(true);
  }
}
function getChildContainingRectFromElement(container, options, ghostEl) {
  var rect = {};
  Array.from(container.children).forEach(function (child) {
    var _rect$left, _rect$top, _rect$right, _rect$bottom;
    if (!closest(child, options.draggable, container, false) || child.animated || child === ghostEl) return;
    var childRect = getRect(child);
    rect.left = Math.min((_rect$left = rect.left) !== null && _rect$left !== void 0 ? _rect$left : Infinity, childRect.left);
    rect.top = Math.min((_rect$top = rect.top) !== null && _rect$top !== void 0 ? _rect$top : Infinity, childRect.top);
    rect.right = Math.max((_rect$right = rect.right) !== null && _rect$right !== void 0 ? _rect$right : -Infinity, childRect.right);
    rect.bottom = Math.max((_rect$bottom = rect.bottom) !== null && _rect$bottom !== void 0 ? _rect$bottom : -Infinity, childRect.bottom);
  });
  rect.width = rect.right - rect.left;
  rect.height = rect.bottom - rect.top;
  rect.x = rect.left;
  rect.y = rect.top;
  return rect;
}
var expando = 'Sortable' + new Date().getTime();

function AnimationStateManager() {
  var animationStates = [],
    animationCallbackId;
  return {
    captureAnimationState: function captureAnimationState() {
      animationStates = [];
      if (!this.options.animation) return;
      var children = [].slice.call(this.el.children);
      children.forEach(function (child) {
        if (css(child, 'display') === 'none' || child === Sortable.ghost) return;
        animationStates.push({
          target: child,
          rect: getRect(child)
        });
        var fromRect = _objectSpread2({}, animationStates[animationStates.length - 1].rect);

        // If animating: compensate for current animation
        if (child.thisAnimationDuration) {
          var childMatrix = matrix(child, true);
          if (childMatrix) {
            fromRect.top -= childMatrix.f;
            fromRect.left -= childMatrix.e;
          }
        }
        child.fromRect = fromRect;
      });
    },
    addAnimationState: function addAnimationState(state) {
      animationStates.push(state);
    },
    removeAnimationState: function removeAnimationState(target) {
      animationStates.splice(indexOfObject(animationStates, {
        target: target
      }), 1);
    },
    animateAll: function animateAll(callback) {
      var _this = this;
      if (!this.options.animation) {
        clearTimeout(animationCallbackId);
        if (typeof callback === 'function') callback();
        return;
      }
      var animating = false,
        animationTime = 0;
      animationStates.forEach(function (state) {
        var time = 0,
          target = state.target,
          fromRect = target.fromRect,
          toRect = getRect(target),
          prevFromRect = target.prevFromRect,
          prevToRect = target.prevToRect,
          animatingRect = state.rect,
          targetMatrix = matrix(target, true);
        if (targetMatrix) {
          // Compensate for current animation
          toRect.top -= targetMatrix.f;
          toRect.left -= targetMatrix.e;
        }
        target.toRect = toRect;
        if (target.thisAnimationDuration) {
          // Could also check if animatingRect is between fromRect and toRect
          if (isRectEqual(prevFromRect, toRect) && !isRectEqual(fromRect, toRect) &&
          // Make sure animatingRect is on line between toRect & fromRect
          (animatingRect.top - toRect.top) / (animatingRect.left - toRect.left) === (fromRect.top - toRect.top) / (fromRect.left - toRect.left)) {
            // If returning to same place as started from animation and on same axis
            time = calculateRealTime(animatingRect, prevFromRect, prevToRect, _this.options);
          }
        }

        // if fromRect != toRect: animate
        if (!isRectEqual(toRect, fromRect)) {
          target.prevFromRect = fromRect;
          target.prevToRect = toRect;
          if (!time) {
            time = _this.options.animation;
          }
          _this.animate(target, animatingRect, toRect, time);
        }
        if (time) {
          animating = true;
          animationTime = Math.max(animationTime, time);
          clearTimeout(target.animationResetTimer);
          target.animationResetTimer = setTimeout(function () {
            target.animationTime = 0;
            target.prevFromRect = null;
            target.fromRect = null;
            target.prevToRect = null;
            target.thisAnimationDuration = null;
          }, time);
          target.thisAnimationDuration = time;
        }
      });
      clearTimeout(animationCallbackId);
      if (!animating) {
        if (typeof callback === 'function') callback();
      } else {
        animationCallbackId = setTimeout(function () {
          if (typeof callback === 'function') callback();
        }, animationTime);
      }
      animationStates = [];
    },
    animate: function animate(target, currentRect, toRect, duration) {
      if (duration) {
        css(target, 'transition', '');
        css(target, 'transform', '');
        var elMatrix = matrix(this.el),
          scaleX = elMatrix && elMatrix.a,
          scaleY = elMatrix && elMatrix.d,
          translateX = (currentRect.left - toRect.left) / (scaleX || 1),
          translateY = (currentRect.top - toRect.top) / (scaleY || 1);
        target.animatingX = !!translateX;
        target.animatingY = !!translateY;
        css(target, 'transform', 'translate3d(' + translateX + 'px,' + translateY + 'px,0)');
        this.forRepaintDummy = repaint(target); // repaint

        css(target, 'transition', 'transform ' + duration + 'ms' + (this.options.easing ? ' ' + this.options.easing : ''));
        css(target, 'transform', 'translate3d(0,0,0)');
        typeof target.animated === 'number' && clearTimeout(target.animated);
        target.animated = setTimeout(function () {
          css(target, 'transition', '');
          css(target, 'transform', '');
          target.animated = false;
          target.animatingX = false;
          target.animatingY = false;
        }, duration);
      }
    }
  };
}
function repaint(target) {
  return target.offsetWidth;
}
function calculateRealTime(animatingRect, fromRect, toRect, options) {
  return Math.sqrt(Math.pow(fromRect.top - animatingRect.top, 2) + Math.pow(fromRect.left - animatingRect.left, 2)) / Math.sqrt(Math.pow(fromRect.top - toRect.top, 2) + Math.pow(fromRect.left - toRect.left, 2)) * options.animation;
}

var plugins = [];
var defaults = {
  initializeByDefault: true
};
var PluginManager = {
  mount: function mount(plugin) {
    // Set default static properties
    for (var option in defaults) {
      if (defaults.hasOwnProperty(option) && !(option in plugin)) {
        plugin[option] = defaults[option];
      }
    }
    plugins.forEach(function (p) {
      if (p.pluginName === plugin.pluginName) {
        throw "Sortable: Cannot mount plugin ".concat(plugin.pluginName, " more than once");
      }
    });
    plugins.push(plugin);
  },
  pluginEvent: function pluginEvent(eventName, sortable, evt) {
    var _this = this;
    this.eventCanceled = false;
    evt.cancel = function () {
      _this.eventCanceled = true;
    };
    var eventNameGlobal = eventName + 'Global';
    plugins.forEach(function (plugin) {
      if (!sortable[plugin.pluginName]) return;
      // Fire global events if it exists in this sortable
      if (sortable[plugin.pluginName][eventNameGlobal]) {
        sortable[plugin.pluginName][eventNameGlobal](_objectSpread2({
          sortable: sortable
        }, evt));
      }

      // Only fire plugin event if plugin is enabled in this sortable,
      // and plugin has event defined
      if (sortable.options[plugin.pluginName] && sortable[plugin.pluginName][eventName]) {
        sortable[plugin.pluginName][eventName](_objectSpread2({
          sortable: sortable
        }, evt));
      }
    });
  },
  initializePlugins: function initializePlugins(sortable, el, defaults, options) {
    plugins.forEach(function (plugin) {
      var pluginName = plugin.pluginName;
      if (!sortable.options[pluginName] && !plugin.initializeByDefault) return;
      var initialized = new plugin(sortable, el, sortable.options);
      initialized.sortable = sortable;
      initialized.options = sortable.options;
      sortable[pluginName] = initialized;

      // Add default options from plugin
      _extends(defaults, initialized.defaults);
    });
    for (var option in sortable.options) {
      if (!sortable.options.hasOwnProperty(option)) continue;
      var modified = this.modifyOption(sortable, option, sortable.options[option]);
      if (typeof modified !== 'undefined') {
        sortable.options[option] = modified;
      }
    }
  },
  getEventProperties: function getEventProperties(name, sortable) {
    var eventProperties = {};
    plugins.forEach(function (plugin) {
      if (typeof plugin.eventProperties !== 'function') return;
      _extends(eventProperties, plugin.eventProperties.call(sortable[plugin.pluginName], name));
    });
    return eventProperties;
  },
  modifyOption: function modifyOption(sortable, name, value) {
    var modifiedValue;
    plugins.forEach(function (plugin) {
      // Plugin must exist on the Sortable
      if (!sortable[plugin.pluginName]) return;

      // If static option listener exists for this option, call in the context of the Sortable's instance of this plugin
      if (plugin.optionListeners && typeof plugin.optionListeners[name] === 'function') {
        modifiedValue = plugin.optionListeners[name].call(sortable[plugin.pluginName], value);
      }
    });
    return modifiedValue;
  }
};

function dispatchEvent(_ref) {
  var sortable = _ref.sortable,
    rootEl = _ref.rootEl,
    name = _ref.name,
    targetEl = _ref.targetEl,
    cloneEl = _ref.cloneEl,
    toEl = _ref.toEl,
    fromEl = _ref.fromEl,
    oldIndex = _ref.oldIndex,
    newIndex = _ref.newIndex,
    oldDraggableIndex = _ref.oldDraggableIndex,
    newDraggableIndex = _ref.newDraggableIndex,
    originalEvent = _ref.originalEvent,
    putSortable = _ref.putSortable,
    extraEventProperties = _ref.extraEventProperties;
  sortable = sortable || rootEl && rootEl[expando];
  if (!sortable) return;
  var evt,
    options = sortable.options,
    onName = 'on' + name.charAt(0).toUpperCase() + name.substr(1);
  // Support for new CustomEvent feature
  if (window.CustomEvent && !IE11OrLess && !Edge) {
    evt = new CustomEvent(name, {
      bubbles: true,
      cancelable: true
    });
  } else {
    evt = document.createEvent('Event');
    evt.initEvent(name, true, true);
  }
  evt.to = toEl || rootEl;
  evt.from = fromEl || rootEl;
  evt.item = targetEl || rootEl;
  evt.clone = cloneEl;
  evt.oldIndex = oldIndex;
  evt.newIndex = newIndex;
  evt.oldDraggableIndex = oldDraggableIndex;
  evt.newDraggableIndex = newDraggableIndex;
  evt.originalEvent = originalEvent;
  evt.pullMode = putSortable ? putSortable.lastPutMode : undefined;
  var allEventProperties = _objectSpread2(_objectSpread2({}, extraEventProperties), PluginManager.getEventProperties(name, sortable));
  for (var option in allEventProperties) {
    evt[option] = allEventProperties[option];
  }
  if (rootEl) {
    rootEl.dispatchEvent(evt);
  }
  if (options[onName]) {
    options[onName].call(sortable, evt);
  }
}

var _excluded = ["evt"];
var pluginEvent = function pluginEvent(eventName, sortable) {
  var _ref = arguments.length > 2 && arguments[2] !== undefined ? arguments[2] : {},
    originalEvent = _ref.evt,
    data = _objectWithoutProperties(_ref, _excluded);
  PluginManager.pluginEvent.bind(Sortable)(eventName, sortable, _objectSpread2({
    dragEl: dragEl,
    parentEl: parentEl,
    ghostEl: ghostEl,
    rootEl: rootEl,
    nextEl: nextEl,
    lastDownEl: lastDownEl,
    cloneEl: cloneEl,
    cloneHidden: cloneHidden,
    dragStarted: moved,
    putSortable: putSortable,
    activeSortable: Sortable.active,
    originalEvent: originalEvent,
    oldIndex: oldIndex,
    oldDraggableIndex: oldDraggableIndex,
    newIndex: newIndex,
    newDraggableIndex: newDraggableIndex,
    hideGhostForTarget: _hideGhostForTarget,
    unhideGhostForTarget: _unhideGhostForTarget,
    cloneNowHidden: function cloneNowHidden() {
      cloneHidden = true;
    },
    cloneNowShown: function cloneNowShown() {
      cloneHidden = false;
    },
    dispatchSortableEvent: function dispatchSortableEvent(name) {
      _dispatchEvent({
        sortable: sortable,
        name: name,
        originalEvent: originalEvent
      });
    }
  }, data));
};
function _dispatchEvent(info) {
  dispatchEvent(_objectSpread2({
    putSortable: putSortable,
    cloneEl: cloneEl,
    targetEl: dragEl,
    rootEl: rootEl,
    oldIndex: oldIndex,
    oldDraggableIndex: oldDraggableIndex,
    newIndex: newIndex,
    newDraggableIndex: newDraggableIndex
  }, info));
}
var dragEl,
  parentEl,
  ghostEl,
  rootEl,
  nextEl,
  lastDownEl,
  cloneEl,
  cloneHidden,
  oldIndex,
  newIndex,
  oldDraggableIndex,
  newDraggableIndex,
  activeGroup,
  putSortable,
  awaitingDragStarted = false,
  ignoreNextClick = false,
  sortables = [],
  tapEvt,
  touchEvt,
  lastDx,
  lastDy,
  tapDistanceLeft,
  tapDistanceTop,
  moved,
  lastTarget,
  lastDirection,
  pastFirstInvertThresh = false,
  isCircumstantialInvert = false,
  targetMoveDistance,
  // For positioning ghost absolutely
  ghostRelativeParent,
  ghostRelativeParentInitialScroll = [],
  // (left, top)

  _silent = false,
  savedInputChecked = [];

/** @const */
var documentExists = typeof document !== 'undefined',
  PositionGhostAbsolutely = IOS,
  CSSFloatProperty = Edge || IE11OrLess ? 'cssFloat' : 'float',
  // This will not pass for IE9, because IE9 DnD only works on anchors
  supportDraggable = documentExists && !ChromeForAndroid && !IOS && 'draggable' in document.createElement('div'),
  supportCssPointerEvents = function () {
    if (!documentExists) return;
    // false when <= IE11
    if (IE11OrLess) {
      return false;
    }
    var el = document.createElement('x');
    el.style.cssText = 'pointer-events:auto';
    return el.style.pointerEvents === 'auto';
  }(),
  _detectDirection = function _detectDirection(el, options) {
    var elCSS = css(el),
      elWidth = parseInt(elCSS.width) - parseInt(elCSS.paddingLeft) - parseInt(elCSS.paddingRight) - parseInt(elCSS.borderLeftWidth) - parseInt(elCSS.borderRightWidth),
      child1 = getChild(el, 0, options),
      child2 = getChild(el, 1, options),
      firstChildCSS = child1 && css(child1),
      secondChildCSS = child2 && css(child2),
      firstChildWidth = firstChildCSS && parseInt(firstChildCSS.marginLeft) + parseInt(firstChildCSS.marginRight) + getRect(child1).width,
      secondChildWidth = secondChildCSS && parseInt(secondChildCSS.marginLeft) + parseInt(secondChildCSS.marginRight) + getRect(child2).width;
    if (elCSS.display === 'flex') {
      return elCSS.flexDirection === 'column' || elCSS.flexDirection === 'column-reverse' ? 'vertical' : 'horizontal';
    }
    if (elCSS.display === 'grid') {
      return elCSS.gridTemplateColumns.split(' ').length <= 1 ? 'vertical' : 'horizontal';
    }
    if (child1 && firstChildCSS["float"] && firstChildCSS["float"] !== 'none') {
      var touchingSideChild2 = firstChildCSS["float"] === 'left' ? 'left' : 'right';
      return child2 && (secondChildCSS.clear === 'both' || secondChildCSS.clear === touchingSideChild2) ? 'vertical' : 'horizontal';
    }
    return child1 && (firstChildCSS.display === 'block' || firstChildCSS.display === 'flex' || firstChildCSS.display === 'table' || firstChildCSS.display === 'grid' || firstChildWidth >= elWidth && elCSS[CSSFloatProperty] === 'none' || child2 && elCSS[CSSFloatProperty] === 'none' && firstChildWidth + secondChildWidth > elWidth) ? 'vertical' : 'horizontal';
  },
  _dragElInRowColumn = function _dragElInRowColumn(dragRect, targetRect, vertical) {
    var dragElS1Opp = vertical ? dragRect.left : dragRect.top,
      dragElS2Opp = vertical ? dragRect.right : dragRect.bottom,
      dragElOppLength = vertical ? dragRect.width : dragRect.height,
      targetS1Opp = vertical ? targetRect.left : targetRect.top,
      targetS2Opp = vertical ? targetRect.right : targetRect.bottom,
      targetOppLength = vertical ? targetRect.width : targetRect.height;
    return dragElS1Opp === targetS1Opp || dragElS2Opp === targetS2Opp || dragElS1Opp + dragElOppLength / 2 === targetS1Opp + targetOppLength / 2;
  },
  /**
   * Detects first nearest empty sortable to X and Y position using emptyInsertThreshold.
   * @param  {Number} x      X position
   * @param  {Number} y      Y position
   * @return {HTMLElement}   Element of the first found nearest Sortable
   */
  _detectNearestEmptySortable = function _detectNearestEmptySortable(x, y) {
    var ret;
    sortables.some(function (sortable) {
      var threshold = sortable[expando].options.emptyInsertThreshold;
      if (!threshold || lastChild(sortable)) return;
      var rect = getRect(sortable),
        insideHorizontally = x >= rect.left - threshold && x <= rect.right + threshold,
        insideVertically = y >= rect.top - threshold && y <= rect.bottom + threshold;
      if (insideHorizontally && insideVertically) {
        return ret = sortable;
      }
    });
    return ret;
  },
  _prepareGroup = function _prepareGroup(options) {
    function toFn(value, pull) {
      return function (to, from, dragEl, evt) {
        var sameGroup = to.options.group.name && from.options.group.name && to.options.group.name === from.options.group.name;
        if (value == null && (pull || sameGroup)) {
          // Default pull value
          // Default pull and put value if same group
          return true;
        } else if (value == null || value === false) {
          return false;
        } else if (pull && value === 'clone') {
          return value;
        } else if (typeof value === 'function') {
          return toFn(value(to, from, dragEl, evt), pull)(to, from, dragEl, evt);
        } else {
          var otherGroup = (pull ? to : from).options.group.name;
          return value === true || typeof value === 'string' && value === otherGroup || value.join && value.indexOf(otherGroup) > -1;
        }
      };
    }
    var group = {};
    var originalGroup = options.group;
    if (!originalGroup || _typeof(originalGroup) != 'object') {
      originalGroup = {
        name: originalGroup
      };
    }
    group.name = originalGroup.name;
    group.checkPull = toFn(originalGroup.pull, true);
    group.checkPut = toFn(originalGroup.put);
    group.revertClone = originalGroup.revertClone;
    options.group = group;
  },
  _hideGhostForTarget = function _hideGhostForTarget() {
    if (!supportCssPointerEvents && ghostEl) {
      css(ghostEl, 'display', 'none');
    }
  },
  _unhideGhostForTarget = function _unhideGhostForTarget() {
    if (!supportCssPointerEvents && ghostEl) {
      css(ghostEl, 'display', '');
    }
  };

// #1184 fix - Prevent click event on fallback if dragged but item not changed position
if (documentExists && !ChromeForAndroid) {
  document.addEventListener('click', function (evt) {
    if (ignoreNextClick) {
      evt.preventDefault();
      evt.stopPropagation && evt.stopPropagation();
      evt.stopImmediatePropagation && evt.stopImmediatePropagation();
      ignoreNextClick = false;
      return false;
    }
  }, true);
}
var nearestEmptyInsertDetectEvent = function nearestEmptyInsertDetectEvent(evt) {
  if (dragEl) {
    evt = evt.touches ? evt.touches[0] : evt;
    var nearest = _detectNearestEmptySortable(evt.clientX, evt.clientY);
    if (nearest) {
      // Create imitation event
      var event = {};
      for (var i in evt) {
        if (evt.hasOwnProperty(i)) {
          event[i] = evt[i];
        }
      }
      event.target = event.rootEl = nearest;
      event.preventDefault = void 0;
      event.stopPropagation = void 0;
      nearest[expando]._onDragOver(event);
    }
  }
};
var _checkOutsideTargetEl = function _checkOutsideTargetEl(evt) {
  if (dragEl) {
    dragEl.parentNode[expando]._isOutsideThisEl(evt.target);
  }
};

/**
 * @class  Sortable
 * @param  {HTMLElement}  el
 * @param  {Object}       [options]
 */
function Sortable(el, options) {
  if (!(el && el.nodeType && el.nodeType === 1)) {
    throw "Sortable: `el` must be an HTMLElement, not ".concat({}.toString.call(el));
  }
  this.el = el; // root element
  this.options = options = _extends({}, options);

  // Export instance
  el[expando] = this;
  var defaults = {
    group: null,
    sort: true,
    disabled: false,
    store: null,
    handle: null,
    draggable: /^[uo]l$/i.test(el.nodeName) ? '>li' : '>*',
    swapThreshold: 1,
    // percentage; 0 <= x <= 1
    invertSwap: false,
    // invert always
    invertedSwapThreshold: null,
    // will be set to same as swapThreshold if default
    removeCloneOnHide: true,
    direction: function direction() {
      return _detectDirection(el, this.options);
    },
    ghostClass: 'sortable-ghost',
    chosenClass: 'sortable-chosen',
    dragClass: 'sortable-drag',
    ignore: 'a, img',
    filter: null,
    preventOnFilter: true,
    animation: 0,
    easing: null,
    setData: function setData(dataTransfer, dragEl) {
      dataTransfer.setData('Text', dragEl.textContent);
    },
    dropBubble: false,
    dragoverBubble: false,
    dataIdAttr: 'data-id',
    delay: 0,
    delayOnTouchOnly: false,
    touchStartThreshold: (Number.parseInt ? Number : window).parseInt(window.devicePixelRatio, 10) || 1,
    forceFallback: false,
    fallbackClass: 'sortable-fallback',
    fallbackOnBody: false,
    fallbackTolerance: 0,
    fallbackOffset: {
      x: 0,
      y: 0
    },
    // Disabled on Safari: #1571; Enabled on Safari IOS: #2244
    supportPointer: Sortable.supportPointer !== false && 'PointerEvent' in window && (!Safari || IOS),
    emptyInsertThreshold: 5
  };
  PluginManager.initializePlugins(this, el, defaults);

  // Set default options
  for (var name in defaults) {
    !(name in options) && (options[name] = defaults[name]);
  }
  _prepareGroup(options);

  // Bind all private methods
  for (var fn in this) {
    if (fn.charAt(0) === '_' && typeof this[fn] === 'function') {
      this[fn] = this[fn].bind(this);
    }
  }

  // Setup drag mode
  this.nativeDraggable = options.forceFallback ? false : supportDraggable;
  if (this.nativeDraggable) {
    // Touch start threshold cannot be greater than the native dragstart threshold
    this.options.touchStartThreshold = 1;
  }

  // Bind events
  if (options.supportPointer) {
    on(el, 'pointerdown', this._onTapStart);
  } else {
    on(el, 'mousedown', this._onTapStart);
    on(el, 'touchstart', this._onTapStart);
  }
  if (this.nativeDraggable) {
    on(el, 'dragover', this);
    on(el, 'dragenter', this);
  }
  sortables.push(this.el);

  // Restore sorting
  options.store && options.store.get && this.sort(options.store.get(this) || []);

  // Add animation state manager
  _extends(this, AnimationStateManager());
}
Sortable.prototype = /** @lends Sortable.prototype */{
  constructor: Sortable,
  _isOutsideThisEl: function _isOutsideThisEl(target) {
    if (!this.el.contains(target) && target !== this.el) {
      lastTarget = null;
    }
  },
  _getDirection: function _getDirection(evt, target) {
    return typeof this.options.direction === 'function' ? this.options.direction.call(this, evt, target, dragEl) : this.options.direction;
  },
  _onTapStart: function _onTapStart( /** Event|TouchEvent */evt) {
    if (!evt.cancelable) return;
    var _this = this,
      el = this.el,
      options = this.options,
      preventOnFilter = options.preventOnFilter,
      type = evt.type,
      touch = evt.touches && evt.touches[0] || evt.pointerType && evt.pointerType === 'touch' && evt,
      target = (touch || evt).target,
      originalTarget = evt.target.shadowRoot && (evt.path && evt.path[0] || evt.composedPath && evt.composedPath()[0]) || target,
      filter = options.filter;
    _saveInputCheckedState(el);

    // Don't trigger start event when an element is been dragged, otherwise the evt.oldindex always wrong when set option.group.
    if (dragEl) {
      return;
    }
    if (/mousedown|pointerdown/.test(type) && evt.button !== 0 || options.disabled) {
      return; // only left button and enabled
    }

    // cancel dnd if original target is content editable
    if (originalTarget.isContentEditable) {
      return;
    }

    // Safari ignores further event handling after mousedown
    if (!this.nativeDraggable && Safari && target && target.tagName.toUpperCase() === 'SELECT') {
      return;
    }
    target = closest(target, options.draggable, el, false);
    if (target && target.animated) {
      return;
    }
    if (lastDownEl === target) {
      // Ignoring duplicate `down`
      return;
    }

    // Get the index of the dragged element within its parent
    oldIndex = index(target);
    oldDraggableIndex = index(target, options.draggable);

    // Check filter
    if (typeof filter === 'function') {
      if (filter.call(this, evt, target, this)) {
        _dispatchEvent({
          sortable: _this,
          rootEl: originalTarget,
          name: 'filter',
          targetEl: target,
          toEl: el,
          fromEl: el
        });
        pluginEvent('filter', _this, {
          evt: evt
        });
        preventOnFilter && evt.preventDefault();
        return; // cancel dnd
      }
    } else if (filter) {
      filter = filter.split(',').some(function (criteria) {
        criteria = closest(originalTarget, criteria.trim(), el, false);
        if (criteria) {
          _dispatchEvent({
            sortable: _this,
            rootEl: criteria,
            name: 'filter',
            targetEl: target,
            fromEl: el,
            toEl: el
          });
          pluginEvent('filter', _this, {
            evt: evt
          });
          return true;
        }
      });
      if (filter) {
        preventOnFilter && evt.preventDefault();
        return; // cancel dnd
      }
    }
    if (options.handle && !closest(originalTarget, options.handle, el, false)) {
      return;
    }

    // Prepare `dragstart`
    this._prepareDragStart(evt, touch, target);
  },
  _prepareDragStart: function _prepareDragStart( /** Event */evt, /** Touch */touch, /** HTMLElement */target) {
    var _this = this,
      el = _this.el,
      options = _this.options,
      ownerDocument = el.ownerDocument,
      dragStartFn;
    if (target && !dragEl && target.parentNode === el) {
      var dragRect = getRect(target);
      rootEl = el;
      dragEl = target;
      parentEl = dragEl.parentNode;
      nextEl = dragEl.nextSibling;
      lastDownEl = target;
      activeGroup = options.group;
      Sortable.dragged = dragEl;
      tapEvt = {
        target: dragEl,
        clientX: (touch || evt).clientX,
        clientY: (touch || evt).clientY
      };
      tapDistanceLeft = tapEvt.clientX - dragRect.left;
      tapDistanceTop = tapEvt.clientY - dragRect.top;
      this._lastX = (touch || evt).clientX;
      this._lastY = (touch || evt).clientY;
      dragEl.style['will-change'] = 'all';
      dragStartFn = function dragStartFn() {
        pluginEvent('delayEnded', _this, {
          evt: evt
        });
        if (Sortable.eventCanceled) {
          _this._onDrop();
          return;
        }
        // Delayed drag has been triggered
        // we can re-enable the events: touchmove/mousemove
        _this._disableDelayedDragEvents();
        if (!FireFox && _this.nativeDraggable) {
          dragEl.draggable = true;
        }

        // Bind the events: dragstart/dragend
        _this._triggerDragStart(evt, touch);

        // Drag start event
        _dispatchEvent({
          sortable: _this,
          name: 'choose',
          originalEvent: evt
        });

        // Chosen item
        toggleClass(dragEl, options.chosenClass, true);
      };

      // Disable "draggable"
      options.ignore.split(',').forEach(function (criteria) {
        find(dragEl, criteria.trim(), _disableDraggable);
      });
      on(ownerDocument, 'dragover', nearestEmptyInsertDetectEvent);
      on(ownerDocument, 'mousemove', nearestEmptyInsertDetectEvent);
      on(ownerDocument, 'touchmove', nearestEmptyInsertDetectEvent);
      if (options.supportPointer) {
        on(ownerDocument, 'pointerup', _this._onDrop);
        // Native D&D triggers pointercancel
        !this.nativeDraggable && on(ownerDocument, 'pointercancel', _this._onDrop);
      } else {
        on(ownerDocument, 'mouseup', _this._onDrop);
        on(ownerDocument, 'touchend', _this._onDrop);
        on(ownerDocument, 'touchcancel', _this._onDrop);
      }

      // Make dragEl draggable (must be before delay for FireFox)
      if (FireFox && this.nativeDraggable) {
        this.options.touchStartThreshold = 4;
        dragEl.draggable = true;
      }
      pluginEvent('delayStart', this, {
        evt: evt
      });

      // Delay is impossible for native DnD in Edge or IE
      if (options.delay && (!options.delayOnTouchOnly || touch) && (!this.nativeDraggable || !(Edge || IE11OrLess))) {
        if (Sortable.eventCanceled) {
          this._onDrop();
          return;
        }
        // If the user moves the pointer or let go the click or touch
        // before the delay has been reached:
        // disable the delayed drag
        if (options.supportPointer) {
          on(ownerDocument, 'pointerup', _this._disableDelayedDrag);
          on(ownerDocument, 'pointercancel', _this._disableDelayedDrag);
        } else {
          on(ownerDocument, 'mouseup', _this._disableDelayedDrag);
          on(ownerDocument, 'touchend', _this._disableDelayedDrag);
          on(ownerDocument, 'touchcancel', _this._disableDelayedDrag);
        }
        on(ownerDocument, 'mousemove', _this._delayedDragTouchMoveHandler);
        on(ownerDocument, 'touchmove', _this._delayedDragTouchMoveHandler);
        options.supportPointer && on(ownerDocument, 'pointermove', _this._delayedDragTouchMoveHandler);
        _this._dragStartTimer = setTimeout(dragStartFn, options.delay);
      } else {
        dragStartFn();
      }
    }
  },
  _delayedDragTouchMoveHandler: function _delayedDragTouchMoveHandler( /** TouchEvent|PointerEvent **/e) {
    var touch = e.touches ? e.touches[0] : e;
    if (Math.max(Math.abs(touch.clientX - this._lastX), Math.abs(touch.clientY - this._lastY)) >= Math.floor(this.options.touchStartThreshold / (this.nativeDraggable && window.devicePixelRatio || 1))) {
      this._disableDelayedDrag();
    }
  },
  _disableDelayedDrag: function _disableDelayedDrag() {
    dragEl && _disableDraggable(dragEl);
    clearTimeout(this._dragStartTimer);
    this._disableDelayedDragEvents();
  },
  _disableDelayedDragEvents: function _disableDelayedDragEvents() {
    var ownerDocument = this.el.ownerDocument;
    off(ownerDocument, 'mouseup', this._disableDelayedDrag);
    off(ownerDocument, 'touchend', this._disableDelayedDrag);
    off(ownerDocument, 'touchcancel', this._disableDelayedDrag);
    off(ownerDocument, 'pointerup', this._disableDelayedDrag);
    off(ownerDocument, 'pointercancel', this._disableDelayedDrag);
    off(ownerDocument, 'mousemove', this._delayedDragTouchMoveHandler);
    off(ownerDocument, 'touchmove', this._delayedDragTouchMoveHandler);
    off(ownerDocument, 'pointermove', this._delayedDragTouchMoveHandler);
  },
  _triggerDragStart: function _triggerDragStart( /** Event */evt, /** Touch */touch) {
    touch = touch || evt.pointerType == 'touch' && evt;
    if (!this.nativeDraggable || touch) {
      if (this.options.supportPointer) {
        on(document, 'pointermove', this._onTouchMove);
      } else if (touch) {
        on(document, 'touchmove', this._onTouchMove);
      } else {
        on(document, 'mousemove', this._onTouchMove);
      }
    } else {
      on(dragEl, 'dragend', this);
      on(rootEl, 'dragstart', this._onDragStart);
    }
    try {
      if (document.selection) {
        _nextTick(function () {
          document.selection.empty();
        });
      } else {
        window.getSelection().removeAllRanges();
      }
    } catch (err) {}
  },
  _dragStarted: function _dragStarted(fallback, evt) {
    awaitingDragStarted = false;
    if (rootEl && dragEl) {
      pluginEvent('dragStarted', this, {
        evt: evt
      });
      if (this.nativeDraggable) {
        on(document, 'dragover', _checkOutsideTargetEl);
      }
      var options = this.options;

      // Apply effect
      !fallback && toggleClass(dragEl, options.dragClass, false);
      toggleClass(dragEl, options.ghostClass, true);
      Sortable.active = this;
      fallback && this._appendGhost();

      // Drag start event
      _dispatchEvent({
        sortable: this,
        name: 'start',
        originalEvent: evt
      });
    } else {
      this._nulling();
    }
  },
  _emulateDragOver: function _emulateDragOver() {
    if (touchEvt) {
      this._lastX = touchEvt.clientX;
      this._lastY = touchEvt.clientY;
      _hideGhostForTarget();
      var target = document.elementFromPoint(touchEvt.clientX, touchEvt.clientY);
      var parent = target;
      while (target && target.shadowRoot) {
        target = target.shadowRoot.elementFromPoint(touchEvt.clientX, touchEvt.clientY);
        if (target === parent) break;
        parent = target;
      }
      dragEl.parentNode[expando]._isOutsideThisEl(target);
      if (parent) {
        do {
          if (parent[expando]) {
            var inserted = void 0;
            inserted = parent[expando]._onDragOver({
              clientX: touchEvt.clientX,
              clientY: touchEvt.clientY,
              target: target,
              rootEl: parent
            });
            if (inserted && !this.options.dragoverBubble) {
              break;
            }
          }
          target = parent; // store last element
        }
        /* jshint boss:true */ while (parent = getParentOrHost(parent));
      }
      _unhideGhostForTarget();
    }
  },
  _onTouchMove: function _onTouchMove( /**TouchEvent*/evt) {
    if (tapEvt) {
      var options = this.options,
        fallbackTolerance = options.fallbackTolerance,
        fallbackOffset = options.fallbackOffset,
        touch = evt.touches ? evt.touches[0] : evt,
        ghostMatrix = ghostEl && matrix(ghostEl, true),
        scaleX = ghostEl && ghostMatrix && ghostMatrix.a,
        scaleY = ghostEl && ghostMatrix && ghostMatrix.d,
        relativeScrollOffset = PositionGhostAbsolutely && ghostRelativeParent && getRelativeScrollOffset(ghostRelativeParent),
        dx = (touch.clientX - tapEvt.clientX + fallbackOffset.x) / (scaleX || 1) + (relativeScrollOffset ? relativeScrollOffset[0] - ghostRelativeParentInitialScroll[0] : 0) / (scaleX || 1),
        dy = (touch.clientY - tapEvt.clientY + fallbackOffset.y) / (scaleY || 1) + (relativeScrollOffset ? relativeScrollOffset[1] - ghostRelativeParentInitialScroll[1] : 0) / (scaleY || 1);

      // only set the status to dragging, when we are actually dragging
      if (!Sortable.active && !awaitingDragStarted) {
        if (fallbackTolerance && Math.max(Math.abs(touch.clientX - this._lastX), Math.abs(touch.clientY - this._lastY)) < fallbackTolerance) {
          return;
        }
        this._onDragStart(evt, true);
      }
      if (ghostEl) {
        if (ghostMatrix) {
          ghostMatrix.e += dx - (lastDx || 0);
          ghostMatrix.f += dy - (lastDy || 0);
        } else {
          ghostMatrix = {
            a: 1,
            b: 0,
            c: 0,
            d: 1,
            e: dx,
            f: dy
          };
        }
        var cssMatrix = "matrix(".concat(ghostMatrix.a, ",").concat(ghostMatrix.b, ",").concat(ghostMatrix.c, ",").concat(ghostMatrix.d, ",").concat(ghostMatrix.e, ",").concat(ghostMatrix.f, ")");
        css(ghostEl, 'webkitTransform', cssMatrix);
        css(ghostEl, 'mozTransform', cssMatrix);
        css(ghostEl, 'msTransform', cssMatrix);
        css(ghostEl, 'transform', cssMatrix);
        lastDx = dx;
        lastDy = dy;
        touchEvt = touch;
      }
      evt.cancelable && evt.preventDefault();
    }
  },
  _appendGhost: function _appendGhost() {
    // Bug if using scale(): https://stackoverflow.com/questions/2637058
    // Not being adjusted for
    if (!ghostEl) {
      var container = this.options.fallbackOnBody ? document.body : rootEl,
        rect = getRect(dragEl, true, PositionGhostAbsolutely, true, container),
        options = this.options;

      // Position absolutely
      if (PositionGhostAbsolutely) {
        // Get relatively positioned parent
        ghostRelativeParent = container;
        while (css(ghostRelativeParent, 'position') === 'static' && css(ghostRelativeParent, 'transform') === 'none' && ghostRelativeParent !== document) {
          ghostRelativeParent = ghostRelativeParent.parentNode;
        }
        if (ghostRelativeParent !== document.body && ghostRelativeParent !== document.documentElement) {
          if (ghostRelativeParent === document) ghostRelativeParent = getWindowScrollingElement();
          rect.top += ghostRelativeParent.scrollTop;
          rect.left += ghostRelativeParent.scrollLeft;
        } else {
          ghostRelativeParent = getWindowScrollingElement();
        }
        ghostRelativeParentInitialScroll = getRelativeScrollOffset(ghostRelativeParent);
      }
      ghostEl = dragEl.cloneNode(true);
      toggleClass(ghostEl, options.ghostClass, false);
      toggleClass(ghostEl, options.fallbackClass, true);
      toggleClass(ghostEl, options.dragClass, true);
      css(ghostEl, 'transition', '');
      css(ghostEl, 'transform', '');
      css(ghostEl, 'box-sizing', 'border-box');
      css(ghostEl, 'margin', 0);
      css(ghostEl, 'top', rect.top);
      css(ghostEl, 'left', rect.left);
      css(ghostEl, 'width', rect.width);
      css(ghostEl, 'height', rect.height);
      css(ghostEl, 'opacity', '0.8');
      css(ghostEl, 'position', PositionGhostAbsolutely ? 'absolute' : 'fixed');
      css(ghostEl, 'zIndex', '100000');
      css(ghostEl, 'pointerEvents', 'none');
      Sortable.ghost = ghostEl;
      container.appendChild(ghostEl);

      // Set transform-origin
      css(ghostEl, 'transform-origin', tapDistanceLeft / parseInt(ghostEl.style.width) * 100 + '% ' + tapDistanceTop / parseInt(ghostEl.style.height) * 100 + '%');
    }
  },
  _onDragStart: function _onDragStart( /**Event*/evt, /**boolean*/fallback) {
    var _this = this;
    var dataTransfer = evt.dataTransfer;
    var options = _this.options;
    pluginEvent('dragStart', this, {
      evt: evt
    });
    if (Sortable.eventCanceled) {
      this._onDrop();
      return;
    }
    pluginEvent('setupClone', this);
    if (!Sortable.eventCanceled) {
      cloneEl = clone(dragEl);
      cloneEl.removeAttribute("id");
      cloneEl.draggable = false;
      cloneEl.style['will-change'] = '';
      this._hideClone();
      toggleClass(cloneEl, this.options.chosenClass, false);
      Sortable.clone = cloneEl;
    }

    // #1143: IFrame support workaround
    _this.cloneId = _nextTick(function () {
      pluginEvent('clone', _this);
      if (Sortable.eventCanceled) return;
      if (!_this.options.removeCloneOnHide) {
        rootEl.insertBefore(cloneEl, dragEl);
      }
      _this._hideClone();
      _dispatchEvent({
        sortable: _this,
        name: 'clone'
      });
    });
    !fallback && toggleClass(dragEl, options.dragClass, true);

    // Set proper drop events
    if (fallback) {
      ignoreNextClick = true;
      _this._loopId = setInterval(_this._emulateDragOver, 50);
    } else {
      // Undo what was set in _prepareDragStart before drag started
      off(document, 'mouseup', _this._onDrop);
      off(document, 'touchend', _this._onDrop);
      off(document, 'touchcancel', _this._onDrop);
      if (dataTransfer) {
        dataTransfer.effectAllowed = 'move';
        options.setData && options.setData.call(_this, dataTransfer, dragEl);
      }
      on(document, 'drop', _this);

      // #1276 fix:
      css(dragEl, 'transform', 'translateZ(0)');
    }
    awaitingDragStarted = true;
    _this._dragStartId = _nextTick(_this._dragStarted.bind(_this, fallback, evt));
    on(document, 'selectstart', _this);
    moved = true;
    window.getSelection().removeAllRanges();
    if (Safari) {
      css(document.body, 'user-select', 'none');
    }
  },
  // Returns true - if no further action is needed (either inserted or another condition)
  _onDragOver: function _onDragOver( /**Event*/evt) {
    var el = this.el,
      target = evt.target,
      dragRect,
      targetRect,
      revert,
      options = this.options,
      group = options.group,
      activeSortable = Sortable.active,
      isOwner = activeGroup === group,
      canSort = options.sort,
      fromSortable = putSortable || activeSortable,
      vertical,
      _this = this,
      completedFired = false;
    if (_silent) return;
    function dragOverEvent(name, extra) {
      pluginEvent(name, _this, _objectSpread2({
        evt: evt,
        isOwner: isOwner,
        axis: vertical ? 'vertical' : 'horizontal',
        revert: revert,
        dragRect: dragRect,
        targetRect: targetRect,
        canSort: canSort,
        fromSortable: fromSortable,
        target: target,
        completed: completed,
        onMove: function onMove(target, after) {
          return _onMove(rootEl, el, dragEl, dragRect, target, getRect(target), evt, after);
        },
        changed: changed
      }, extra));
    }

    // Capture animation state
    function capture() {
      dragOverEvent('dragOverAnimationCapture');
      _this.captureAnimationState();
      if (_this !== fromSortable) {
        fromSortable.captureAnimationState();
      }
    }

    // Return invocation when dragEl is inserted (or completed)
    function completed(insertion) {
      dragOverEvent('dragOverCompleted', {
        insertion: insertion
      });
      if (insertion) {
        // Clones must be hidden before folding animation to capture dragRectAbsolute properly
        if (isOwner) {
          activeSortable._hideClone();
        } else {
          activeSortable._showClone(_this);
        }
        if (_this !== fromSortable) {
          // Set ghost class to new sortable's ghost class
          toggleClass(dragEl, putSortable ? putSortable.options.ghostClass : activeSortable.options.ghostClass, false);
          toggleClass(dragEl, options.ghostClass, true);
        }
        if (putSortable !== _this && _this !== Sortable.active) {
          putSortable = _this;
        } else if (_this === Sortable.active && putSortable) {
          putSortable = null;
        }

        // Animation
        if (fromSortable === _this) {
          _this._ignoreWhileAnimating = target;
        }
        _this.animateAll(function () {
          dragOverEvent('dragOverAnimationComplete');
          _this._ignoreWhileAnimating = null;
        });
        if (_this !== fromSortable) {
          fromSortable.animateAll();
          fromSortable._ignoreWhileAnimating = null;
        }
      }

      // Null lastTarget if it is not inside a previously swapped element
      if (target === dragEl && !dragEl.animated || target === el && !target.animated) {
        lastTarget = null;
      }

      // no bubbling and not fallback
      if (!options.dragoverBubble && !evt.rootEl && target !== document) {
        dragEl.parentNode[expando]._isOutsideThisEl(evt.target);

        // Do not detect for empty insert if already inserted
        !insertion && nearestEmptyInsertDetectEvent(evt);
      }
      !options.dragoverBubble && evt.stopPropagation && evt.stopPropagation();
      return completedFired = true;
    }

    // Call when dragEl has been inserted
    function changed() {
      newIndex = index(dragEl);
      newDraggableIndex = index(dragEl, options.draggable);
      _dispatchEvent({
        sortable: _this,
        name: 'change',
        toEl: el,
        newIndex: newIndex,
        newDraggableIndex: newDraggableIndex,
        originalEvent: evt
      });
    }
    if (evt.preventDefault !== void 0) {
      evt.cancelable && evt.preventDefault();
    }
    target = closest(target, options.draggable, el, true);
    dragOverEvent('dragOver');
    if (Sortable.eventCanceled) return completedFired;
    if (dragEl.contains(evt.target) || target.animated && target.animatingX && target.animatingY || _this._ignoreWhileAnimating === target) {
      return completed(false);
    }
    ignoreNextClick = false;
    if (activeSortable && !options.disabled && (isOwner ? canSort || (revert = parentEl !== rootEl) // Reverting item into the original list
    : putSortable === this || (this.lastPutMode = activeGroup.checkPull(this, activeSortable, dragEl, evt)) && group.checkPut(this, activeSortable, dragEl, evt))) {
      vertical = this._getDirection(evt, target) === 'vertical';
      dragRect = getRect(dragEl);
      dragOverEvent('dragOverValid');
      if (Sortable.eventCanceled) return completedFired;
      if (revert) {
        parentEl = rootEl; // actualization
        capture();
        this._hideClone();
        dragOverEvent('revert');
        if (!Sortable.eventCanceled) {
          if (nextEl) {
            rootEl.insertBefore(dragEl, nextEl);
          } else {
            rootEl.appendChild(dragEl);
          }
        }
        return completed(true);
      }
      var elLastChild = lastChild(el, options.draggable);
      if (!elLastChild || _ghostIsLast(evt, vertical, this) && !elLastChild.animated) {
        // Insert to end of list

        // If already at end of list: Do not insert
        if (elLastChild === dragEl) {
          return completed(false);
        }

        // if there is a last element, it is the target
        if (elLastChild && el === evt.target) {
          target = elLastChild;
        }
        if (target) {
          targetRect = getRect(target);
        }
        if (_onMove(rootEl, el, dragEl, dragRect, target, targetRect, evt, !!target) !== false) {
          capture();
          if (elLastChild && elLastChild.nextSibling) {
            // the last draggable element is not the last node
            el.insertBefore(dragEl, elLastChild.nextSibling);
          } else {
            el.appendChild(dragEl);
          }
          parentEl = el; // actualization

          changed();
          return completed(true);
        }
      } else if (elLastChild && _ghostIsFirst(evt, vertical, this)) {
        // Insert to start of list
        var firstChild = getChild(el, 0, options, true);
        if (firstChild === dragEl) {
          return completed(false);
        }
        target = firstChild;
        targetRect = getRect(target);
        if (_onMove(rootEl, el, dragEl, dragRect, target, targetRect, evt, false) !== false) {
          capture();
          el.insertBefore(dragEl, firstChild);
          parentEl = el; // actualization

          changed();
          return completed(true);
        }
      } else if (target.parentNode === el) {
        targetRect = getRect(target);
        var direction = 0,
          targetBeforeFirstSwap,
          differentLevel = dragEl.parentNode !== el,
          differentRowCol = !_dragElInRowColumn(dragEl.animated && dragEl.toRect || dragRect, target.animated && target.toRect || targetRect, vertical),
          side1 = vertical ? 'top' : 'left',
          scrolledPastTop = isScrolledPast(target, 'top', 'top') || isScrolledPast(dragEl, 'top', 'top'),
          scrollBefore = scrolledPastTop ? scrolledPastTop.scrollTop : void 0;
        if (lastTarget !== target) {
          targetBeforeFirstSwap = targetRect[side1];
          pastFirstInvertThresh = false;
          isCircumstantialInvert = !differentRowCol && options.invertSwap || differentLevel;
        }
        direction = _getSwapDirection(evt, target, targetRect, vertical, differentRowCol ? 1 : options.swapThreshold, options.invertedSwapThreshold == null ? options.swapThreshold : options.invertedSwapThreshold, isCircumstantialInvert, lastTarget === target);
        var sibling;
        if (direction !== 0) {
          // Check if target is beside dragEl in respective direction (ignoring hidden elements)
          var dragIndex = index(dragEl);
          do {
            dragIndex -= direction;
            sibling = parentEl.children[dragIndex];
          } while (sibling && (css(sibling, 'display') === 'none' || sibling === ghostEl));
        }
        // If dragEl is already beside target: Do not insert
        if (direction === 0 || sibling === target) {
          return completed(false);
        }
        lastTarget = target;
        lastDirection = direction;
        var nextSibling = target.nextElementSibling,
          after = false;
        after = direction === 1;
        var moveVector = _onMove(rootEl, el, dragEl, dragRect, target, targetRect, evt, after);
        if (moveVector !== false) {
          if (moveVector === 1 || moveVector === -1) {
            after = moveVector === 1;
          }
          _silent = true;
          setTimeout(_unsilent, 30);
          capture();
          if (after && !nextSibling) {
            el.appendChild(dragEl);
          } else {
            target.parentNode.insertBefore(dragEl, after ? nextSibling : target);
          }

          // Undo chrome's scroll adjustment (has no effect on other browsers)
          if (scrolledPastTop) {
            scrollBy(scrolledPastTop, 0, scrollBefore - scrolledPastTop.scrollTop);
          }
          parentEl = dragEl.parentNode; // actualization

          // must be done before animation
          if (targetBeforeFirstSwap !== undefined && !isCircumstantialInvert) {
            targetMoveDistance = Math.abs(targetBeforeFirstSwap - getRect(target)[side1]);
          }
          changed();
          return completed(true);
        }
      }
      if (el.contains(dragEl)) {
        return completed(false);
      }
    }
    return false;
  },
  _ignoreWhileAnimating: null,
  _offMoveEvents: function _offMoveEvents() {
    off(document, 'mousemove', this._onTouchMove);
    off(document, 'touchmove', this._onTouchMove);
    off(document, 'pointermove', this._onTouchMove);
    off(document, 'dragover', nearestEmptyInsertDetectEvent);
    off(document, 'mousemove', nearestEmptyInsertDetectEvent);
    off(document, 'touchmove', nearestEmptyInsertDetectEvent);
  },
  _offUpEvents: function _offUpEvents() {
    var ownerDocument = this.el.ownerDocument;
    off(ownerDocument, 'mouseup', this._onDrop);
    off(ownerDocument, 'touchend', this._onDrop);
    off(ownerDocument, 'pointerup', this._onDrop);
    off(ownerDocument, 'pointercancel', this._onDrop);
    off(ownerDocument, 'touchcancel', this._onDrop);
    off(document, 'selectstart', this);
  },
  _onDrop: function _onDrop( /**Event*/evt) {
    var el = this.el,
      options = this.options;

    // Get the index of the dragged element within its parent
    newIndex = index(dragEl);
    newDraggableIndex = index(dragEl, options.draggable);
    pluginEvent('drop', this, {
      evt: evt
    });
    parentEl = dragEl && dragEl.parentNode;

    // Get again after plugin event
    newIndex = index(dragEl);
    newDraggableIndex = index(dragEl, options.draggable);
    if (Sortable.eventCanceled) {
      this._nulling();
      return;
    }
    awaitingDragStarted = false;
    isCircumstantialInvert = false;
    pastFirstInvertThresh = false;
    clearInterval(this._loopId);
    clearTimeout(this._dragStartTimer);
    _cancelNextTick(this.cloneId);
    _cancelNextTick(this._dragStartId);

    // Unbind events
    if (this.nativeDraggable) {
      off(document, 'drop', this);
      off(el, 'dragstart', this._onDragStart);
    }
    this._offMoveEvents();
    this._offUpEvents();
    if (Safari) {
      css(document.body, 'user-select', '');
    }
    css(dragEl, 'transform', '');
    if (evt) {
      if (moved) {
        evt.cancelable && evt.preventDefault();
        !options.dropBubble && evt.stopPropagation();
      }
      ghostEl && ghostEl.parentNode && ghostEl.parentNode.removeChild(ghostEl);
      if (rootEl === parentEl || putSortable && putSortable.lastPutMode !== 'clone') {
        // Remove clone(s)
        cloneEl && cloneEl.parentNode && cloneEl.parentNode.removeChild(cloneEl);
      }
      if (dragEl) {
        if (this.nativeDraggable) {
          off(dragEl, 'dragend', this);
        }
        _disableDraggable(dragEl);
        dragEl.style['will-change'] = '';

        // Remove classes
        // ghostClass is added in dragStarted
        if (moved && !awaitingDragStarted) {
          toggleClass(dragEl, putSortable ? putSortable.options.ghostClass : this.options.ghostClass, false);
        }
        toggleClass(dragEl, this.options.chosenClass, false);

        // Drag stop event
        _dispatchEvent({
          sortable: this,
          name: 'unchoose',
          toEl: parentEl,
          newIndex: null,
          newDraggableIndex: null,
          originalEvent: evt
        });
        if (rootEl !== parentEl) {
          if (newIndex >= 0) {
            // Add event
            _dispatchEvent({
              rootEl: parentEl,
              name: 'add',
              toEl: parentEl,
              fromEl: rootEl,
              originalEvent: evt
            });

            // Remove event
            _dispatchEvent({
              sortable: this,
              name: 'remove',
              toEl: parentEl,
              originalEvent: evt
            });

            // drag from one list and drop into another
            _dispatchEvent({
              rootEl: parentEl,
              name: 'sort',
              toEl: parentEl,
              fromEl: rootEl,
              originalEvent: evt
            });
            _dispatchEvent({
              sortable: this,
              name: 'sort',
              toEl: parentEl,
              originalEvent: evt
            });
          }
          putSortable && putSortable.save();
        } else {
          if (newIndex !== oldIndex) {
            if (newIndex >= 0) {
              // drag & drop within the same list
              _dispatchEvent({
                sortable: this,
                name: 'update',
                toEl: parentEl,
                originalEvent: evt
              });
              _dispatchEvent({
                sortable: this,
                name: 'sort',
                toEl: parentEl,
                originalEvent: evt
              });
            }
          }
        }
        if (Sortable.active) {
          /* jshint eqnull:true */
          if (newIndex == null || newIndex === -1) {
            newIndex = oldIndex;
            newDraggableIndex = oldDraggableIndex;
          }
          _dispatchEvent({
            sortable: this,
            name: 'end',
            toEl: parentEl,
            originalEvent: evt
          });

          // Save sorting
          this.save();
        }
      }
    }
    this._nulling();
  },
  _nulling: function _nulling() {
    pluginEvent('nulling', this);
    rootEl = dragEl = parentEl = ghostEl = nextEl = cloneEl = lastDownEl = cloneHidden = tapEvt = touchEvt = moved = newIndex = newDraggableIndex = oldIndex = oldDraggableIndex = lastTarget = lastDirection = putSortable = activeGroup = Sortable.dragged = Sortable.ghost = Sortable.clone = Sortable.active = null;
    var el = this.el;
    savedInputChecked.forEach(function (checkEl) {
      if (el.contains(checkEl)) {
        checkEl.checked = true;
      }
    });
    savedInputChecked.length = lastDx = lastDy = 0;
  },
  handleEvent: function handleEvent( /**Event*/evt) {
    switch (evt.type) {
      case 'drop':
      case 'dragend':
        this._onDrop(evt);
        break;
      case 'dragenter':
      case 'dragover':
        if (dragEl) {
          this._onDragOver(evt);
          _globalDragOver(evt);
        }
        break;
      case 'selectstart':
        evt.preventDefault();
        break;
    }
  },
  /**
   * Serializes the item into an array of string.
   * @returns {String[]}
   */
  toArray: function toArray() {
    var order = [],
      el,
      children = this.el.children,
      i = 0,
      n = children.length,
      options = this.options;
    for (; i < n; i++) {
      el = children[i];
      if (closest(el, options.draggable, this.el, false)) {
        order.push(el.getAttribute(options.dataIdAttr) || _generateId(el));
      }
    }
    return order;
  },
  /**
   * Sorts the elements according to the array.
   * @param  {String[]}  order  order of the items
   */
  sort: function sort(order, useAnimation) {
    var items = {},
      rootEl = this.el;
    this.toArray().forEach(function (id, i) {
      var el = rootEl.children[i];
      if (closest(el, this.options.draggable, rootEl, false)) {
        items[id] = el;
      }
    }, this);
    useAnimation && this.captureAnimationState();
    order.forEach(function (id) {
      if (items[id]) {
        rootEl.removeChild(items[id]);
        rootEl.appendChild(items[id]);
      }
    });
    useAnimation && this.animateAll();
  },
  /**
   * Save the current sorting
   */
  save: function save() {
    var store = this.options.store;
    store && store.set && store.set(this);
  },
  /**
   * For each element in the set, get the first element that matches the selector by testing the element itself and traversing up through its ancestors in the DOM tree.
   * @param   {HTMLElement}  el
   * @param   {String}       [selector]  default: `options.draggable`
   * @returns {HTMLElement|null}
   */
  closest: function closest$1(el, selector) {
    return closest(el, selector || this.options.draggable, this.el, false);
  },
  /**
   * Set/get option
   * @param   {string} name
   * @param   {*}      [value]
   * @returns {*}
   */
  option: function option(name, value) {
    var options = this.options;
    if (value === void 0) {
      return options[name];
    } else {
      var modifiedValue = PluginManager.modifyOption(this, name, value);
      if (typeof modifiedValue !== 'undefined') {
        options[name] = modifiedValue;
      } else {
        options[name] = value;
      }
      if (name === 'group') {
        _prepareGroup(options);
      }
    }
  },
  /**
   * Destroy
   */
  destroy: function destroy() {
    pluginEvent('destroy', this);
    var el = this.el;
    el[expando] = null;
    off(el, 'mousedown', this._onTapStart);
    off(el, 'touchstart', this._onTapStart);
    off(el, 'pointerdown', this._onTapStart);
    if (this.nativeDraggable) {
      off(el, 'dragover', this);
      off(el, 'dragenter', this);
    }
    // Remove draggable attributes
    Array.prototype.forEach.call(el.querySelectorAll('[draggable]'), function (el) {
      el.removeAttribute('draggable');
    });
    this._onDrop();
    this._disableDelayedDragEvents();
    sortables.splice(sortables.indexOf(this.el), 1);
    this.el = el = null;
  },
  _hideClone: function _hideClone() {
    if (!cloneHidden) {
      pluginEvent('hideClone', this);
      if (Sortable.eventCanceled) return;
      css(cloneEl, 'display', 'none');
      if (this.options.removeCloneOnHide && cloneEl.parentNode) {
        cloneEl.parentNode.removeChild(cloneEl);
      }
      cloneHidden = true;
    }
  },
  _showClone: function _showClone(putSortable) {
    if (putSortable.lastPutMode !== 'clone') {
      this._hideClone();
      return;
    }
    if (cloneHidden) {
      pluginEvent('showClone', this);
      if (Sortable.eventCanceled) return;

      // show clone at dragEl or original position
      if (dragEl.parentNode == rootEl && !this.options.group.revertClone) {
        rootEl.insertBefore(cloneEl, dragEl);
      } else if (nextEl) {
        rootEl.insertBefore(cloneEl, nextEl);
      } else {
        rootEl.appendChild(cloneEl);
      }
      if (this.options.group.revertClone) {
        this.animate(dragEl, cloneEl);
      }
      css(cloneEl, 'display', '');
      cloneHidden = false;
    }
  }
};
function _globalDragOver( /**Event*/evt) {
  if (evt.dataTransfer) {
    evt.dataTransfer.dropEffect = 'move';
  }
  evt.cancelable && evt.preventDefault();
}
function _onMove(fromEl, toEl, dragEl, dragRect, targetEl, targetRect, originalEvent, willInsertAfter) {
  var evt,
    sortable = fromEl[expando],
    onMoveFn = sortable.options.onMove,
    retVal;
  // Support for new CustomEvent feature
  if (window.CustomEvent && !IE11OrLess && !Edge) {
    evt = new CustomEvent('move', {
      bubbles: true,
      cancelable: true
    });
  } else {
    evt = document.createEvent('Event');
    evt.initEvent('move', true, true);
  }
  evt.to = toEl;
  evt.from = fromEl;
  evt.dragged = dragEl;
  evt.draggedRect = dragRect;
  evt.related = targetEl || toEl;
  evt.relatedRect = targetRect || getRect(toEl);
  evt.willInsertAfter = willInsertAfter;
  evt.originalEvent = originalEvent;
  fromEl.dispatchEvent(evt);
  if (onMoveFn) {
    retVal = onMoveFn.call(sortable, evt, originalEvent);
  }
  return retVal;
}
function _disableDraggable(el) {
  el.draggable = false;
}
function _unsilent() {
  _silent = false;
}
function _ghostIsFirst(evt, vertical, sortable) {
  var firstElRect = getRect(getChild(sortable.el, 0, sortable.options, true));
  var childContainingRect = getChildContainingRectFromElement(sortable.el, sortable.options, ghostEl);
  var spacer = 10;
  return vertical ? evt.clientX < childContainingRect.left - spacer || evt.clientY < firstElRect.top && evt.clientX < firstElRect.right : evt.clientY < childContainingRect.top - spacer || evt.clientY < firstElRect.bottom && evt.clientX < firstElRect.left;
}
function _ghostIsLast(evt, vertical, sortable) {
  var lastElRect = getRect(lastChild(sortable.el, sortable.options.draggable));
  var childContainingRect = getChildContainingRectFromElement(sortable.el, sortable.options, ghostEl);
  var spacer = 10;
  return vertical ? evt.clientX > childContainingRect.right + spacer || evt.clientY > lastElRect.bottom && evt.clientX > lastElRect.left : evt.clientY > childContainingRect.bottom + spacer || evt.clientX > lastElRect.right && evt.clientY > lastElRect.top;
}
function _getSwapDirection(evt, target, targetRect, vertical, swapThreshold, invertedSwapThreshold, invertSwap, isLastTarget) {
  var mouseOnAxis = vertical ? evt.clientY : evt.clientX,
    targetLength = vertical ? targetRect.height : targetRect.width,
    targetS1 = vertical ? targetRect.top : targetRect.left,
    targetS2 = vertical ? targetRect.bottom : targetRect.right,
    invert = false;
  if (!invertSwap) {
    // Never invert or create dragEl shadow when target movemenet causes mouse to move past the end of regular swapThreshold
    if (isLastTarget && targetMoveDistance < targetLength * swapThreshold) {
      // multiplied only by swapThreshold because mouse will already be inside target by (1 - threshold) * targetLength / 2
      // check if past first invert threshold on side opposite of lastDirection
      if (!pastFirstInvertThresh && (lastDirection === 1 ? mouseOnAxis > targetS1 + targetLength * invertedSwapThreshold / 2 : mouseOnAxis < targetS2 - targetLength * invertedSwapThreshold / 2)) {
        // past first invert threshold, do not restrict inverted threshold to dragEl shadow
        pastFirstInvertThresh = true;
      }
      if (!pastFirstInvertThresh) {
        // dragEl shadow (target move distance shadow)
        if (lastDirection === 1 ? mouseOnAxis < targetS1 + targetMoveDistance // over dragEl shadow
        : mouseOnAxis > targetS2 - targetMoveDistance) {
          return -lastDirection;
        }
      } else {
        invert = true;
      }
    } else {
      // Regular
      if (mouseOnAxis > targetS1 + targetLength * (1 - swapThreshold) / 2 && mouseOnAxis < targetS2 - targetLength * (1 - swapThreshold) / 2) {
        return _getInsertDirection(target);
      }
    }
  }
  invert = invert || invertSwap;
  if (invert) {
    // Invert of regular
    if (mouseOnAxis < targetS1 + targetLength * invertedSwapThreshold / 2 || mouseOnAxis > targetS2 - targetLength * invertedSwapThreshold / 2) {
      return mouseOnAxis > targetS1 + targetLength / 2 ? 1 : -1;
    }
  }
  return 0;
}

/**
 * Gets the direction dragEl must be swapped relative to target in order to make it
 * seem that dragEl has been "inserted" into that element's position
 * @param  {HTMLElement} target       The target whose position dragEl is being inserted at
 * @return {Number}                   Direction dragEl must be swapped
 */
function _getInsertDirection(target) {
  if (index(dragEl) < index(target)) {
    return 1;
  } else {
    return -1;
  }
}

/**
 * Generate id
 * @param   {HTMLElement} el
 * @returns {String}
 * @private
 */
function _generateId(el) {
  var str = el.tagName + el.className + el.src + el.href + el.textContent,
    i = str.length,
    sum = 0;
  while (i--) {
    sum += str.charCodeAt(i);
  }
  return sum.toString(36);
}
function _saveInputCheckedState(root) {
  savedInputChecked.length = 0;
  var inputs = root.getElementsByTagName('input');
  var idx = inputs.length;
  while (idx--) {
    var el = inputs[idx];
    el.checked && savedInputChecked.push(el);
  }
}
function _nextTick(fn) {
  return setTimeout(fn, 0);
}
function _cancelNextTick(id) {
  return clearTimeout(id);
}

// Fixed #973:
if (documentExists) {
  on(document, 'touchmove', function (evt) {
    if ((Sortable.active || awaitingDragStarted) && evt.cancelable) {
      evt.preventDefault();
    }
  });
}

// Export utils
Sortable.utils = {
  on: on,
  off: off,
  css: css,
  find: find,
  is: function is(el, selector) {
    return !!closest(el, selector, el, false);
  },
  extend: extend,
  throttle: throttle,
  closest: closest,
  toggleClass: toggleClass,
  clone: clone,
  index: index,
  nextTick: _nextTick,
  cancelNextTick: _cancelNextTick,
  detectDirection: _detectDirection,
  getChild: getChild,
  expando: expando
};

/**
 * Get the Sortable instance of an element
 * @param  {HTMLElement} element The element
 * @return {Sortable|undefined}         The instance of Sortable
 */
Sortable.get = function (element) {
  return element[expando];
};

/**
 * Mount a plugin to Sortable
 * @param  {...SortablePlugin|SortablePlugin[]} plugins       Plugins being mounted
 */
Sortable.mount = function () {
  for (var _len = arguments.length, plugins = new Array(_len), _key = 0; _key < _len; _key++) {
    plugins[_key] = arguments[_key];
  }
  if (plugins[0].constructor === Array) plugins = plugins[0];
  plugins.forEach(function (plugin) {
    if (!plugin.prototype || !plugin.prototype.constructor) {
      throw "Sortable: Mounted plugin must be a constructor function, not ".concat({}.toString.call(plugin));
    }
    if (plugin.utils) Sortable.utils = _objectSpread2(_objectSpread2({}, Sortable.utils), plugin.utils);
    PluginManager.mount(plugin);
  });
};

/**
 * Create sortable instance
 * @param {HTMLElement}  el
 * @param {Object}      [options]
 */
Sortable.create = function (el, options) {
  return new Sortable(el, options);
};

// Export
Sortable.version = version;

var autoScrolls = [],
  scrollEl,
  scrollRootEl,
  scrolling = false,
  lastAutoScrollX,
  lastAutoScrollY,
  touchEvt$1,
  pointerElemChangedInterval;
function AutoScrollPlugin() {
  function AutoScroll() {
    this.defaults = {
      scroll: true,
      forceAutoScrollFallback: false,
      scrollSensitivity: 30,
      scrollSpeed: 10,
      bubbleScroll: true
    };

    // Bind all private methods
    for (var fn in this) {
      if (fn.charAt(0) === '_' && typeof this[fn] === 'function') {
        this[fn] = this[fn].bind(this);
      }
    }
  }
  AutoScroll.prototype = {
    dragStarted: function dragStarted(_ref) {
      var originalEvent = _ref.originalEvent;
      if (this.sortable.nativeDraggable) {
        on(document, 'dragover', this._handleAutoScroll);
      } else {
        if (this.options.supportPointer) {
          on(document, 'pointermove', this._handleFallbackAutoScroll);
        } else if (originalEvent.touches) {
          on(document, 'touchmove', this._handleFallbackAutoScroll);
        } else {
          on(document, 'mousemove', this._handleFallbackAutoScroll);
        }
      }
    },
    dragOverCompleted: function dragOverCompleted(_ref2) {
      var originalEvent = _ref2.originalEvent;
      // For when bubbling is canceled and using fallback (fallback 'touchmove' always reached)
      if (!this.options.dragOverBubble && !originalEvent.rootEl) {
        this._handleAutoScroll(originalEvent);
      }
    },
    drop: function drop() {
      if (this.sortable.nativeDraggable) {
        off(document, 'dragover', this._handleAutoScroll);
      } else {
        off(document, 'pointermove', this._handleFallbackAutoScroll);
        off(document, 'touchmove', this._handleFallbackAutoScroll);
        off(document, 'mousemove', this._handleFallbackAutoScroll);
      }
      clearPointerElemChangedInterval();
      clearAutoScrolls();
      cancelThrottle();
    },
    nulling: function nulling() {
      touchEvt$1 = scrollRootEl = scrollEl = scrolling = pointerElemChangedInterval = lastAutoScrollX = lastAutoScrollY = null;
      autoScrolls.length = 0;
    },
    _handleFallbackAutoScroll: function _handleFallbackAutoScroll(evt) {
      this._handleAutoScroll(evt, true);
    },
    _handleAutoScroll: function _handleAutoScroll(evt, fallback) {
      var _this = this;
      var x = (evt.touches ? evt.touches[0] : evt).clientX,
        y = (evt.touches ? evt.touches[0] : evt).clientY,
        elem = document.elementFromPoint(x, y);
      touchEvt$1 = evt;

      // IE does not seem to have native autoscroll,
      // Edge's autoscroll seems too conditional,
      // MACOS Safari does not have autoscroll,
      // Firefox and Chrome are good
      if (fallback || this.options.forceAutoScrollFallback || Edge || IE11OrLess || Safari) {
        autoScroll(evt, this.options, elem, fallback);

        // Listener for pointer element change
        var ogElemScroller = getParentAutoScrollElement(elem, true);
        if (scrolling && (!pointerElemChangedInterval || x !== lastAutoScrollX || y !== lastAutoScrollY)) {
          pointerElemChangedInterval && clearPointerElemChangedInterval();
          // Detect for pointer elem change, emulating native DnD behaviour
          pointerElemChangedInterval = setInterval(function () {
            var newElem = getParentAutoScrollElement(document.elementFromPoint(x, y), true);
            if (newElem !== ogElemScroller) {
              ogElemScroller = newElem;
              clearAutoScrolls();
            }
            autoScroll(evt, _this.options, newElem, fallback);
          }, 10);
          lastAutoScrollX = x;
          lastAutoScrollY = y;
        }
      } else {
        // if DnD is enabled (and browser has good autoscrolling), first autoscroll will already scroll, so get parent autoscroll of first autoscroll
        if (!this.options.bubbleScroll || getParentAutoScrollElement(elem, true) === getWindowScrollingElement()) {
          clearAutoScrolls();
          return;
        }
        autoScroll(evt, this.options, getParentAutoScrollElement(elem, false), false);
      }
    }
  };
  return _extends(AutoScroll, {
    pluginName: 'scroll',
    initializeByDefault: true
  });
}
function clearAutoScrolls() {
  autoScrolls.forEach(function (autoScroll) {
    clearInterval(autoScroll.pid);
  });
  autoScrolls = [];
}
function clearPointerElemChangedInterval() {
  clearInterval(pointerElemChangedInterval);
}
var autoScroll = throttle(function (evt, options, rootEl, isFallback) {
  // Bug: https://bugzilla.mozilla.org/show_bug.cgi?id=505521
  if (!options.scroll) return;
  var x = (evt.touches ? evt.touches[0] : evt).clientX,
    y = (evt.touches ? evt.touches[0] : evt).clientY,
    sens = options.scrollSensitivity,
    speed = options.scrollSpeed,
    winScroller = getWindowScrollingElement();
  var scrollThisInstance = false,
    scrollCustomFn;

  // New scroll root, set scrollEl
  if (scrollRootEl !== rootEl) {
    scrollRootEl = rootEl;
    clearAutoScrolls();
    scrollEl = options.scroll;
    scrollCustomFn = options.scrollFn;
    if (scrollEl === true) {
      scrollEl = getParentAutoScrollElement(rootEl, true);
    }
  }
  var layersOut = 0;
  var currentParent = scrollEl;
  do {
    var el = currentParent,
      rect = getRect(el),
      top = rect.top,
      bottom = rect.bottom,
      left = rect.left,
      right = rect.right,
      width = rect.width,
      height = rect.height,
      canScrollX = void 0,
      canScrollY = void 0,
      scrollWidth = el.scrollWidth,
      scrollHeight = el.scrollHeight,
      elCSS = css(el),
      scrollPosX = el.scrollLeft,
      scrollPosY = el.scrollTop;
    if (el === winScroller) {
      canScrollX = width < scrollWidth && (elCSS.overflowX === 'auto' || elCSS.overflowX === 'scroll' || elCSS.overflowX === 'visible');
      canScrollY = height < scrollHeight && (elCSS.overflowY === 'auto' || elCSS.overflowY === 'scroll' || elCSS.overflowY === 'visible');
    } else {
      canScrollX = width < scrollWidth && (elCSS.overflowX === 'auto' || elCSS.overflowX === 'scroll');
      canScrollY = height < scrollHeight && (elCSS.overflowY === 'auto' || elCSS.overflowY === 'scroll');
    }
    var vx = canScrollX && (Math.abs(right - x) <= sens && scrollPosX + width < scrollWidth) - (Math.abs(left - x) <= sens && !!scrollPosX);
    var vy = canScrollY && (Math.abs(bottom - y) <= sens && scrollPosY + height < scrollHeight) - (Math.abs(top - y) <= sens && !!scrollPosY);
    if (!autoScrolls[layersOut]) {
      for (var i = 0; i <= layersOut; i++) {
        if (!autoScrolls[i]) {
          autoScrolls[i] = {};
        }
      }
    }
    if (autoScrolls[layersOut].vx != vx || autoScrolls[layersOut].vy != vy || autoScrolls[layersOut].el !== el) {
      autoScrolls[layersOut].el = el;
      autoScrolls[layersOut].vx = vx;
      autoScrolls[layersOut].vy = vy;
      clearInterval(autoScrolls[layersOut].pid);
      if (vx != 0 || vy != 0) {
        scrollThisInstance = true;
        /* jshint loopfunc:true */
        autoScrolls[layersOut].pid = setInterval(function () {
          // emulate drag over during autoscroll (fallback), emulating native DnD behaviour
          if (isFallback && this.layer === 0) {
            Sortable.active._onTouchMove(touchEvt$1); // To move ghost if it is positioned absolutely
          }
          var scrollOffsetY = autoScrolls[this.layer].vy ? autoScrolls[this.layer].vy * speed : 0;
          var scrollOffsetX = autoScrolls[this.layer].vx ? autoScrolls[this.layer].vx * speed : 0;
          if (typeof scrollCustomFn === 'function') {
            if (scrollCustomFn.call(Sortable.dragged.parentNode[expando], scrollOffsetX, scrollOffsetY, evt, touchEvt$1, autoScrolls[this.layer].el) !== 'continue') {
              return;
            }
          }
          scrollBy(autoScrolls[this.layer].el, scrollOffsetX, scrollOffsetY);
        }.bind({
          layer: layersOut
        }), 24);
      }
    }
    layersOut++;
  } while (options.bubbleScroll && currentParent !== winScroller && (currentParent = getParentAutoScrollElement(currentParent, false)));
  scrolling = scrollThisInstance; // in case another function catches scrolling as false in between when it is not
}, 30);

var drop = function drop(_ref) {
  var originalEvent = _ref.originalEvent,
    putSortable = _ref.putSortable,
    dragEl = _ref.dragEl,
    activeSortable = _ref.activeSortable,
    dispatchSortableEvent = _ref.dispatchSortableEvent,
    hideGhostForTarget = _ref.hideGhostForTarget,
    unhideGhostForTarget = _ref.unhideGhostForTarget;
  if (!originalEvent) return;
  var toSortable = putSortable || activeSortable;
  hideGhostForTarget();
  var touch = originalEvent.changedTouches && originalEvent.changedTouches.length ? originalEvent.changedTouches[0] : originalEvent;
  var target = document.elementFromPoint(touch.clientX, touch.clientY);
  unhideGhostForTarget();
  if (toSortable && !toSortable.el.contains(target)) {
    dispatchSortableEvent('spill');
    this.onSpill({
      dragEl: dragEl,
      putSortable: putSortable
    });
  }
};
function Revert() {}
Revert.prototype = {
  startIndex: null,
  dragStart: function dragStart(_ref2) {
    var oldDraggableIndex = _ref2.oldDraggableIndex;
    this.startIndex = oldDraggableIndex;
  },
  onSpill: function onSpill(_ref3) {
    var dragEl = _ref3.dragEl,
      putSortable = _ref3.putSortable;
    this.sortable.captureAnimationState();
    if (putSortable) {
      putSortable.captureAnimationState();
    }
    var nextSibling = getChild(this.sortable.el, this.startIndex, this.options);
    if (nextSibling) {
      this.sortable.el.insertBefore(dragEl, nextSibling);
    } else {
      this.sortable.el.appendChild(dragEl);
    }
    this.sortable.animateAll();
    if (putSortable) {
      putSortable.animateAll();
    }
  },
  drop: drop
};
_extends(Revert, {
  pluginName: 'revertOnSpill'
});
function Remove() {}
Remove.prototype = {
  onSpill: function onSpill(_ref4) {
    var dragEl = _ref4.dragEl,
      putSortable = _ref4.putSortable;
    var parentSortable = putSortable || this.sortable;
    parentSortable.captureAnimationState();
    dragEl.parentNode && dragEl.parentNode.removeChild(dragEl);
    parentSortable.animateAll();
  },
  drop: drop
};
_extends(Remove, {
  pluginName: 'removeOnSpill'
});

Sortable.mount(new AutoScrollPlugin());
Sortable.mount(Remove, Revert);

function TextQuestion($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    let { question = void 0 } = $$props;
    $$renderer2.push(`<div><label class="font-medium">Question `);
    Required($$renderer2);
    $$renderer2.push(`<!----> <input type="text" class="input form-input text-sm" required="" maxlength="45"${attr("value", question.label)}/> `);
    Hint($$renderer2, {
      children: ($$renderer3) => {
        $$renderer3.push(`<!---->What members are asked. 45 characters at most.`);
      }
    });
    $$renderer2.push(`<!----></label></div> <div><label class="font-medium">Maximum length <input type="number" class="input form-input text-sm" required="" min="1" max="1000"${attr("value", question.maxLength)}/> `);
    Hint($$renderer2, {
      children: ($$renderer3) => {
        $$renderer3.push(`<!---->The most characters members can write. 1000 at most.`);
      }
    });
    $$renderer2.push(`<!----></label></div> <div><label class="font-medium">Minimum length <input type="number" class="input form-input text-sm" required="" min="0" max="1000"${attr("value", question.minLength)}/> `);
    Hint($$renderer2, {
      children: ($$renderer3) => {
        $$renderer3.push(`<!---->The fewest characters members must write. 0 means any length.`);
      }
    });
    $$renderer2.push(`<!----></label></div> <div><label class="font-medium">Placeholder <input type="text" class="input form-input text-sm" maxlength="100"${attr("value", question.placeholder)}/> `);
    Hint($$renderer2, {
      children: ($$renderer3) => {
        $$renderer3.push(`<!---->Example text shown in the empty box. It disappears when members start writing.`);
      }
    });
    $$renderer2.push(`<!----></label></div> <div><label${attr("for", `required-${stringify(question.id)}`)} class="font-medium">Required <input type="checkbox"${attr("id", `required-${stringify(question.id)}`)} class="form-checkbox"${attr("checked", question.required, true)}/> `);
    Hint($$renderer2, {
      children: ($$renderer3) => {
        $$renderer3.push(`<!---->When off, members can skip this question.`);
      }
    });
    $$renderer2.push(`<!----></label></div> <div><label class="font-medium">Size of the box `);
    $$renderer2.select(
      {
        class: "input form-multiselect",
        required: true,
        value: question.style
      },
      ($$renderer3) => {
        $$renderer3.option({ value: 1, class: "p-1" }, ($$renderer4) => {
          $$renderer4.push(`Short (single-line)`);
        });
        $$renderer3.option({ value: 2, class: "p-1" }, ($$renderer4) => {
          $$renderer4.push(`Long (multi-line)`);
        });
      }
    );
    $$renderer2.push(`</label></div> <div><label class="font-medium">Already filled in with <textarea class="input form-input text-sm" maxlength="1000">`);
    const $$body = escape_html(question.value);
    if ($$body) {
      $$renderer2.push(`${$$body}`);
    }
    $$renderer2.push(`</textarea> `);
    Hint($$renderer2, {
      children: ($$renderer3) => {
        $$renderer3.push(`<!---->Text that is already in the box. Members can change it.`);
      }
    });
    $$renderer2.push(`<!----></label></div>`);
    bind_props($$props, { question });
  });
}
function MenuQuestion($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    let { question = void 0 } = $$props;
    $$renderer2.push(`<div><label class="font-medium">Question `);
    Required($$renderer2);
    $$renderer2.push(`<!----> <input type="text" class="input form-input text-sm" required="" maxlength="45"${attr(
      "value",
      // Discord allows at most 25 choices, and never more than there are options
      question.label
    )}/> `);
    Hint($$renderer2, {
      children: ($$renderer3) => {
        $$renderer3.push(`<!---->What members are asked. 45 characters at most.`);
      }
    });
    $$renderer2.push(`<!----></label></div> <div><label class="font-medium">Most choices <input type="number" class="input form-input text-sm" required="" min="1" max="25"${attr("value", question.maxLength)}/> `);
    Hint($$renderer2, {
      children: ($$renderer3) => {
        $$renderer3.push(`<!---->The most options a member can pick.`);
      }
    });
    $$renderer2.push(`<!----></label></div> <div><label class="font-medium">Fewest choices <input type="number" class="input form-input text-sm" default="1" required="" min="0" max="25"${attr("value", question.minLength)}/> `);
    Hint($$renderer2, {
      children: ($$renderer3) => {
        $$renderer3.push(`<!---->The fewest options a member must pick, if the question is required.`);
      }
    });
    $$renderer2.push(`<!----></label></div> <div><label class="font-medium">Required <input type="checkbox" class="form-checkbox"${attr("checked", question.required, true)}/> `);
    Hint($$renderer2, {
      children: ($$renderer3) => {
        $$renderer3.push(`<!---->When off, members can skip this question.`);
      }
    });
    $$renderer2.push(`<!----></label></div> <div><div class="font-medium">Options (${escape_html(question.options?.length ?? 0)}/25) `);
    Required($$renderer2);
    $$renderer2.push(`<!----> <button type="button" class="rounded-lg px-2 font-medium text-yellow-500 transition duration-300 hover:text-yellow-300 disabled:cursor-not-allowed dark:text-yellow-500 dark:hover:text-yellow-500/50"><i class="fa-solid fa-pencil"></i> Edit</button></div> <div><ul class="list-inside list-disc"><!--[-->`);
    const each_array = ensure_array_like(question.options ?? []);
    for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
      let option = each_array[$$index];
      $$renderer2.push(`<li>${escape_html(option.label)}</li>`);
    }
    $$renderer2.push(`<!--]--></ul></div></div> <div><div><label class="font-medium">Placeholder <input type="text" class="input form-input text-sm" maxlength="100"${attr("value", question.placeholder)}/> `);
    Hint($$renderer2, {
      children: ($$renderer3) => {
        $$renderer3.push(`<!---->The text shown on the menu before anything is picked.`);
      }
    });
    $$renderer2.push(`<!----></label></div></div>`);
    bind_props($$props, { question });
  });
}
function Questions($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    let loading = {};
    let expanded = null;
    let $$settled = true;
    let $$inner_renderer;
    function $$render_inner($$renderer3) {
      $$renderer3.push(`<div class="list-group flex flex-col gap-2"><!--[-->`);
      const each_array = ensure_array_like(questionsState.questions);
      for (let i = 0, $$length = each_array.length; i < $$length; i++) {
        let q = each_array[i];
        $$renderer3.push(`<div${attr("data-id", q.id)} class="list-group-item rounded-xl bg-gray-100/50 p-4 dark:bg-slate-800/50"><div class="w-full"><div class="flex items-center gap-2 md:gap-4"><i class="handle fa-solid fa-grip-vertical cursor-move text-gray-500 dark:text-slate-400"></i> <div class="w-full"><span class="font-medium">${escape_html(q.label)}</span> <button type="button"${attr("disabled", loading[q.id], true)} class="text-red-300 transition duration-300 hover:text-red-500 disabled:cursor-not-allowed dark:text-red-500/50 dark:hover:text-red-500" title="Remove"${attr("aria-label", `Remove ${stringify(q.label)}`)}>`);
        if (loading[q.id]) {
          $$renderer3.push(`<!--[0--><i class="fa-solid fa-spinner animate-spin"></i>`);
        } else {
          $$renderer3.push(`<!--[-1--><i class="fa-solid fa-xmark"></i>`);
        }
        $$renderer3.push(`<!--]--></button> <button type="button" class="flex w-full cursor-pointer select-none justify-between font-medium text-gray-500 transition duration-300 hover:text-blurple dark:text-slate-400 dark:hover:text-blurple"><span class="text-sm">Click to ${escape_html(expanded === q.id ? "collapse" : "expand")}</span> <i${attr_class(`fa-solid ${expanded === q.id ? "fa-angle-up" : "fa-angle-down"} self-end text-xl`)}></i></button></div></div> `);
        if (expanded === q.id) {
          $$renderer3.push(`<!--[0--><div class="my-4 text-sm"><div class="grid grid-cols-1 gap-3"><div><label class="font-medium">Kind of answer `);
          Required($$renderer3);
          $$renderer3.push(`<!----> `);
          $$renderer3.select(
            {
              class: "input form-multiselect text-sm",
              required: true,
              value: q.type,
              onchange: () => {
                if (q.type === "TEXT") {
                  q.maxLength = 1e3;
                  q.minLength = 0;
                } else if (q.type === "MENU") {
                  q.maxLength = 1;
                  q.minLength = 1;
                  q.options ??= [];
                }
              }
            },
            ($$renderer4) => {
              $$renderer4.option({ value: null, class: "p-1", default: true, disabled: true }, ($$renderer5) => {
                $$renderer5.push(`Choose one`);
              });
              $$renderer4.option({ value: "TEXT", class: "p-1" }, ($$renderer5) => {
                $$renderer5.push(`Text the member writes`);
              });
              $$renderer4.option({ value: "MENU", class: "p-1" }, ($$renderer5) => {
                $$renderer5.push(`Choose from a list`);
              });
            }
          );
          $$renderer3.push(`</label></div> `);
          if (q.type === "TEXT") {
            $$renderer3.push("<!--[0-->");
            TextQuestion($$renderer3, {
              get question() {
                return questionsState.questions[i];
              },
              set question($$value) {
                questionsState.questions[i] = $$value;
                $$settled = false;
              }
            });
          } else if (q.type === "MENU") {
            $$renderer3.push("<!--[1-->");
            MenuQuestion($$renderer3, {
              get question() {
                return questionsState.questions[i];
              },
              set question($$value) {
                questionsState.questions[i] = $$value;
                $$settled = false;
              }
            });
          } else {
            $$renderer3.push("<!--[-1-->");
          }
          $$renderer3.push(`<!--]--></div></div>`);
        } else {
          $$renderer3.push("<!--[-1-->");
        }
        $$renderer3.push(`<!--]--></div></div>`);
      }
      $$renderer3.push(`<!--]--></div>`);
    }
    do {
      $$settled = true;
      $$inner_renderer = $$renderer2.copy();
      $$render_inner($$inner_renderer);
    } while (!$$settled);
    $$renderer2.subsume($$inner_renderer);
  });
}
function RoleLimits($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    let { roles, value = [] } = $$props;
    const MAX = 50;
    $$renderer2.push(`<div class="flex flex-col gap-2"><!--[-->`);
    const each_array = ensure_array_like(value);
    for (let i = 0, $$length = each_array.length; i < $$length; i++) {
      let rule = each_array[i];
      $$renderer2.push(`<div class="flex items-center gap-2">`);
      $$renderer2.select(
        {
          "aria-label": `Role for limit ${stringify(i + 1)}`,
          class: "input form-multiselect mt-0 grow font-normal",
          value: rule.role
        },
        ($$renderer3) => {
          $$renderer3.option({ value: "", disabled: true }, ($$renderer4) => {
            $$renderer4.push(`Choose a role`);
          });
          $$renderer3.push(`<!--[-->`);
          const each_array_1 = ensure_array_like(roles);
          for (let $$index = 0, $$length2 = each_array_1.length; $$index < $$length2; $$index++) {
            let role = each_array_1[$$index];
            $$renderer3.option({ value: role.id, style: role._style }, ($$renderer4) => {
              $$renderer4.push(`${escape_html(role.unicodeEmoji || "")} ${escape_html(role.name)}`);
            });
          }
          $$renderer3.push(`<!--]-->`);
        }
      );
      $$renderer2.push(` <input type="number" min="0" max="100"${attr("aria-label", `Ticket limit ${stringify(i + 1)}`)} class="input form-input mt-0 w-24"${attr("value", rule.limit)}/> <button type="button" class="text-red-400 hover:text-red-600"${attr("aria-label", `Remove limit ${stringify(i + 1)}`)}><i class="fa-solid fa-xmark"></i></button></div>`);
    }
    $$renderer2.push(`<!--]--> `);
    if (value.length < MAX) {
      $$renderer2.push(`<!--[0--><button type="button" class="self-start rounded-lg px-3 py-1 text-base font-medium text-green-600 transition duration-300 hover:bg-green-500/10 dark:text-green-400"><i class="fa-solid fa-circle-plus"></i> Add role limit</button>`);
    } else {
      $$renderer2.push("<!--[-1-->");
    }
    $$renderer2.push(`<!--]--></div>`);
    bind_props($$props, { value });
  });
}
function PingRoleRules($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    let { roles, value = [], disabled = false } = $$props;
    const MAX = 50;
    let $$settled = true;
    let $$inner_renderer;
    function $$render_inner($$renderer3) {
      $$renderer3.push(`<div class="flex flex-col gap-3"><!--[-->`);
      const each_array = ensure_array_like(value);
      for (let i = 0, $$length = each_array.length; i < $$length; i++) {
        let rule = each_array[i];
        $$renderer3.push(`<fieldset class="rounded-lg border border-gray-200 p-3 dark:border-slate-600"><legend class="px-1 text-sm font-semibold">Rule ${escape_html(i + 1)}</legend> <div class="grid grid-cols-1 gap-3 sm:grid-cols-2"><div><p class="text-sm font-medium">If the creator has any of</p> `);
        RoleSelect($$renderer3, {
          roles,
          disabled,
          label: `Creator roles for rule ${stringify(i + 1)}`,
          get value() {
            return rule.roles;
          },
          set value($$value) {
            rule.roles = $$value;
            $$settled = false;
          }
        });
        $$renderer3.push(`<!----></div> <div><p class="text-sm font-medium">Ping these roles instead</p> `);
        RoleSelect($$renderer3, {
          roles,
          disabled,
          label: `Roles to ping for rule ${stringify(i + 1)}`,
          get value() {
            return rule.ping;
          },
          set value($$value) {
            rule.ping = $$value;
            $$settled = false;
          }
        });
        $$renderer3.push(`<!----></div></div> `);
        if (!disabled) {
          $$renderer3.push(`<!--[0--><button type="button" class="mt-2 text-sm text-red-500 hover:underline">Remove rule</button>`);
        } else {
          $$renderer3.push("<!--[-1-->");
        }
        $$renderer3.push(`<!--]--></fieldset>`);
      }
      $$renderer3.push(`<!--]--> `);
      if (value.length < MAX && !disabled) {
        $$renderer3.push(`<!--[0--><button type="button" class="self-start rounded-lg px-3 py-1 text-base font-medium text-green-600 transition duration-300 hover:bg-green-500/10 dark:text-green-400"><i class="fa-solid fa-circle-plus"></i> Add ping rule</button>`);
      } else {
        $$renderer3.push("<!--[-1-->");
      }
      $$renderer3.push(`<!--]--></div>`);
    }
    do {
      $$settled = true;
      $$inner_renderer = $$renderer2.copy();
      $$render_inner($$inner_renderer);
    } while (!$$settled);
    $$renderer2.subsume($$inner_renderer);
    bind_props($$props, { value });
  });
}
function OverrideSelect($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    let { value = null, label, serverValue } = $$props;
    const inherit = serverValue === void 0 ? "Use server setting" : `Use server setting (${serverValue ? "on" : "off"})`;
    $$renderer2.select(
      {
        "aria-label": label,
        class: "input form-multiselect font-normal",
        value: override.toSelect(value),
        onchange: (e) => value = override.fromSelect(e.currentTarget.value)
      },
      ($$renderer3) => {
        $$renderer3.option({ value: "inherit" }, ($$renderer4) => {
          $$renderer4.push(`${escape_html(inherit)}`);
        });
        $$renderer3.option({ value: "on" }, ($$renderer4) => {
          $$renderer4.push(`On`);
        });
        $$renderer3.option({ value: "off" }, ($$renderer4) => {
          $$renderer4.push(`Off`);
        });
      }
    );
    bind_props($$props, { value });
  });
}
function AutomationRules($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    let { value = [], tags = [] } = $$props;
    const MAX = 10;
    const input = "form-input rounded-md border-transparent bg-gray-100 text-base shadow-sm focus:border-2 focus:border-blurple focus:bg-white focus:ring-0 dark:bg-slate-800";
    $$renderer2.push(`<div class="flex flex-col gap-3"><!--[-->`);
    const each_array = ensure_array_like(value);
    for (let i = 0, $$length = each_array.length; i < $$length; i++) {
      let rule = each_array[i];
      $$renderer2.push(`<fieldset class="flex flex-wrap items-center gap-2 rounded-lg border border-gray-200 p-2 text-base dark:border-slate-600"><legend class="sr-only">Automation ${escape_html(i + 1)}</legend> <span>When</span> `);
      $$renderer2.select(
        {
          class: input,
          "aria-label": `Automation ${stringify(i + 1)}: waiting for`,
          value: rule.waitingOn
        },
        ($$renderer3) => {
          $$renderer3.option({ value: "STAFF" }, ($$renderer4) => {
            $$renderer4.push(`staff haven't`);
          });
          $$renderer3.option({ value: "CREATOR" }, ($$renderer4) => {
            $$renderer4.push(`the creator hasn't`);
          });
        }
      );
      $$renderer2.push(` <span>replied for</span> <input type="text" class="form-input rounded-md border-transparent bg-gray-100 text-base shadow-sm focus:border-2 focus:border-blurple focus:bg-white focus:ring-0 dark:bg-slate-800 w-24" required="" placeholder="e.g. 4h"${attr("aria-label", `Automation ${stringify(i + 1)}: after`)}${attr("value", rule.after)}/> `);
      $$renderer2.select(
        {
          class: input,
          "aria-label": `Automation ${stringify(i + 1)}: action`,
          value: rule.action
        },
        ($$renderer3) => {
          $$renderer3.option({ value: "TAG" }, ($$renderer4) => {
            $$renderer4.push(`send a tag`);
          });
          $$renderer3.option({ value: "CLOSE" }, ($$renderer4) => {
            $$renderer4.push(`close the ticket`);
          });
        }
      );
      $$renderer2.push(` `);
      if (rule.action === "TAG") {
        $$renderer2.push("<!--[0-->");
        $$renderer2.select(
          {
            class: input,
            required: true,
            "aria-label": `Automation ${stringify(i + 1)}: tag`,
            value: rule.tag
          },
          ($$renderer3) => {
            $$renderer3.option({ value: "", disabled: true }, ($$renderer4) => {
              $$renderer4.push(`Choose a tag`);
            });
            $$renderer3.push(`<!--[-->`);
            const each_array_1 = ensure_array_like(tags);
            for (let $$index = 0, $$length2 = each_array_1.length; $$index < $$length2; $$index++) {
              let tag = each_array_1[$$index];
              $$renderer3.option({ value: tag.name }, ($$renderer4) => {
                $$renderer4.push(`${escape_html(tag.name)}`);
              });
            }
            $$renderer3.push(`<!--]-->`);
          }
        );
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]--> <button type="button" class="ml-auto text-red-400 hover:text-red-600"${attr("aria-label", `Remove automation ${stringify(i + 1)}`)}><i class="fa-solid fa-xmark"></i></button></fieldset>`);
    }
    $$renderer2.push(`<!--]--> `);
    if (value.length < MAX) {
      $$renderer2.push(`<!--[0--><button type="button" class="self-start rounded-lg px-3 py-1 text-base font-medium text-green-600 transition duration-300 hover:bg-green-500/10 dark:text-green-400"><i class="fa-solid fa-circle-plus"></i> Add automation</button>`);
    } else {
      $$renderer2.push("<!--[-1-->");
    }
    $$renderer2.push(`<!--]--></div>`);
    bind_props($$props, { value });
  });
}
function CreatorRoles($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    let { roles, value = void 0 } = $$props;
    let $$settled = true;
    let $$inner_renderer;
    function $$render_inner($$renderer3) {
      $$renderer3.push(`<div class="grid grid-cols-1 gap-4"><!--[-->`);
      const each_array = ensure_array_like(CREATOR_ROLE_EVENTS);
      for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
        let [event, title] = each_array[$$index];
        $$renderer3.push(`<fieldset class="rounded-lg border border-gray-200 p-3 dark:border-slate-600"><legend class="px-1 text-base font-medium">${escape_html(title)}</legend> <div class="grid grid-cols-1 gap-3 sm:grid-cols-2"><label class="text-sm font-medium">Give `);
        RoleSelect($$renderer3, {
          roles,
          label: `${stringify(title)}: give`,
          size: "h-24",
          get value() {
            return value[event].add;
          },
          set value($$value) {
            value[event].add = $$value;
            $$settled = false;
          }
        });
        $$renderer3.push(`<!----></label> <label class="text-sm font-medium">Take away `);
        RoleSelect($$renderer3, {
          roles,
          label: `${stringify(title)}: take away`,
          size: "h-24",
          get value() {
            return value[event].remove;
          },
          set value($$value) {
            value[event].remove = $$value;
            $$settled = false;
          }
        });
        $$renderer3.push(`<!----></label></div></fieldset>`);
      }
      $$renderer3.push(`<!--]--></div>`);
    }
    do {
      $$settled = true;
      $$inner_renderer = $$renderer2.copy();
      $$render_inner($$inner_renderer);
    } while (!$$settled);
    $$renderer2.subsume($$inner_renderer);
    bind_props($$props, { value });
  });
}
function _page($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    let { data } = $$props;
    let tmp = data, category = tmp.category, channels = tmp.channels, roles = tmp.roles;
    tmp.url;
    const viaDashboardRole = data.guild?.viaDashboardRole === true;
    const slowmodes = [
      "5s",
      "10s",
      "15s",
      "30s",
      "1m",
      "2m",
      "5m",
      "10m",
      "15m",
      "30m",
      "1h",
      "2h",
      "6h"
    ];
    questionsState.questions = category.questions;
    const textChannels = channels.filter((c) => c.type === 0).sort((a, b) => (a.rawPosition ?? 0) - (b.rawPosition ?? 0));
    channels = channels.filter((c) => c.type === 4);
    roles = roles.filter((r) => r.name !== "@everyone").sort((a, b) => b.rawPosition - a.rawPosition);
    roles.forEach((r) => {
      r._hexColor = r.color > 0 ? `#${r.color.toString(16).padStart(6, "0")}` : null;
      r._style = r._hexColor ? `color: ${r._hexColor}` : "";
    });
    category.cooldown = durationToInput(category.cooldown);
    category.autoClose = durationToInput(category.autoClose, { allowOff: true });
    category.staleAfter = durationToInput(category.staleAfter, { allowOff: true });
    category.archive ??= null;
    category.openingStyle ??= "EMBED";
    category.claimHide ??= true;
    category.claimTakeover ??= false;
    category.claimReleaseLocked ??= false;
    category.claimedChannelName ??= "";
    category.claimedCategory ??= "";
    let closedChannel = closedChannelToForm(category.keepClosedFor);
    category.claimButton ??= null;
    category.closeButton ??= null;
    category.blockedRoles ??= [];
    category.fallbackCategories ??= [];
    category.pingRoleRules = (category.pingRoleRules ?? []).map((r) => ({ roles: [...r.roles ?? []], ping: [...r.ping ?? []] }));
    category.roleLimits = (category.roleLimits ?? []).map((r) => ({ ...r }));
    category.buttonLabel ??= "";
    category.buttonStyle ??= "";
    category.closedChannelName ??= "";
    category.closedLimit ??= 0;
    category.closedMessage ??= "";
    category.openDm ??= "";
    category.reopenedMessage ??= "";
    category.staffThread ??= false;
    category.outOfHours ??= "WARN";
    category.creatorRoles = creatorRolesToForm(category.creatorRoles);
    category.channelType ??= "CHANNEL";
    category.threadParent ??= "";
    category.onCreatorLeave ??= "CLOSE";
    category.automations = automationsToForm(category.automations);
    const tags = (data.tags ?? []).map((t) => ({ name: t.name })).sort((a, b) => a.name.localeCompare(b.name));
    let customHours = Array.isArray(category.workingHours);
    category.workingHours = workingHoursToForm(category.workingHours ?? data.settings?.workingHours);
    const serverSettings = data.settings ?? {};
    let loadingSubmit = false;
    let loadingDelete = false;
    const isNew = !category.id;
    const base = `/settings/${data.guild.id}`;
    const username = getContext("user").username;
    const section = Object.fromEntries(CATEGORY_SECTIONS.map((s) => [s.id, s]));
    const changes = trackChanges(() => ({
      category,
      closedChannel,
      customHours,
      questions: questionsState.questions
    }));
    const channelNamePreview = derived(() => category.channelName.replace(/{+\s?num(?:ber)?(?::(\d{1,2}))?\s?}+/gi, (_, zeros) => "1".padStart(Math.min(Number(zeros) || 0, 10), "0")).replace(/{+\s?(?:nick|display)(?:name)?\s?}+/gi, username).replace(/{+\s?(?:user)?name\s?}+/gi, username));
    const getRole = (id) => roles.find((r) => r.id === id);
    const safeMs = (value) => {
      try {
        return ms(String(value)) ?? null;
      } catch {
        return null;
      }
    };
    run(() => {
      category.customTopic = questionsState.questions.find((q) => q.id === category.customTopic) ? category.customTopic : null;
    });
    const bot = derived(() => ({
      avatar: data.client?.avatar,
      name: data.client?.username ?? "Tickets"
    }));
    const me = derived(() => ({
      avatar: data.user?.avatar ? `https://cdn.discordapp.com/avatars/${data.user.id}/${data.user.avatar}.webp` : null,
      name: data.user?.username ?? "member"
    }));
    const previewFields = derived(() => questionsState.questions.length > 0 ? questionsState.questions.map((q) => ({
      name: q.label || "Question",
      value: q.type === "MENU" ? q.options?.[0]?.label ?? "An option" : "An example answer"
    })) : category.requireTopic ? [{ name: "Topic", value: "An example topic" }] : []);
    const openingPreview = derived(() => openingMessagePreview({
      bot: bot(),
      buttons: openingButtons({
        claim: category.claiming && (category.claimButton ?? serverSettings.claimButton) ? "claim" : null,
        close: category.closeButton ?? serverSettings.closeButton,
        edit: previewFields().length > 0
      }),
      category,
      colour: serverSettings.primaryColour,
      creator: category.anonymousCreator ? { avatar: null, name: "Anonymous member" } : me(),
      fields: previewFields(),
      footer: serverSettings.footer,
      pingRoles: (category.pingRoles ?? []).map(getRole).filter(Boolean).map((r) => ({ color: r._hexColor, name: r.name })),
      stats: data.guild?.stats,
      style: category.openingStyle,
      v2: serverSettings.componentsV2 === true
    }));
    const closedPreview = derived(() => closedMessagePreview({
      archive: category.archive ?? serverSettings.archive ?? true,
      bot: bot(),
      closedBy: category.anonymous ? "Staff" : me().name,
      colour: serverSettings.primaryColour,
      footer: serverSettings.footer,
      keepClosedFor: closedChannel.mode === "timed" ? safeMs(closedChannel.after) ?? 0 : 0
    }));
    run(() => {
      category.requireTopic = questionsState.questions.length > 0 ? false : category.requireTopic;
    });
    function managerOnly($$renderer3) {
      if (viaDashboardRole) {
        $$renderer3.push("<!--[0-->");
        Hint($$renderer3, {
          children: ($$renderer4) => {
            $$renderer4.push(`<!---->Only members with Manage Server can change this.`);
          }
        });
      } else {
        $$renderer3.push("<!--[-1-->");
      }
      $$renderer3.push(`<!--]-->`);
    }
    let $$settled = true;
    let $$inner_renderer;
    function $$render_inner($$renderer3) {
      head("146q1uw", $$renderer3, ($$renderer4) => {
        $$renderer4.title(($$renderer5) => {
          $$renderer5.push(`<title>${escape_html(category.name || "New category")} - ${escape_html(data.guild?.name ?? "Discord Tickets")}</title>`);
        });
      });
      UnsavedChanges($$renderer3, { modified: changes.modified });
      $$renderer3.push(`<!----> <div class="mx-auto max-w-5xl">`);
      PageHeader($$renderer3, {
        title: `${emoji.get(category.emoji) ?? ""} ${category.name || "New category"}`.trim(),
        back: { href: `${base}/categories`, label: "Categories" },
        help: `${base}/help`,
        children: ($$renderer4) => {
          if (isNew) {
            $$renderer4.push(`<!--[0-->Fill in the first three sections and save. Everything else already has a sensible default, and
			you can change it later.`);
          } else {
            $$renderer4.push(`<!--[-1-->The settings most servers need are open. Click a section to see the rest.`);
          }
          $$renderer4.push(`<!--]-->`);
        }
      });
      $$renderer3.push(`<!----> `);
      {
        $$renderer3.push("<!--[-1-->");
      }
      $$renderer3.push(`<!--]--> <div class="grid grid-cols-1 gap-8 lg:grid-cols-[13rem,minmax(0,1fr)]">`);
      SectionNav($$renderer3, { sections: CATEGORY_SECTIONS });
      $$renderer3.push(`<!----> <form class="flex flex-col gap-6">`);
      Section($$renderer3, spread_props([
        section.basics,
        {
          children: ($$renderer4) => {
            Field($$renderer4, {
              name: "category.name",
              required: true,
              children: ($$renderer5) => {
                $$renderer5.push(`<input type="text" class="input form-input" required="" maxlength="30"${attr("value", category.name)}/>`);
              }
            });
            $$renderer4.push(`<!----> `);
            Field($$renderer4, {
              name: "category.description",
              required: true,
              children: ($$renderer5) => {
                $$renderer5.push(`<input type="text" class="input form-input" required="" maxlength="100"${attr("value", category.description)}/>`);
              }
            });
            $$renderer4.push(`<!----> `);
            Field($$renderer4, {
              name: "category.emoji",
              required: true,
              children: ($$renderer5) => {
                $$renderer5.push(`<span class="text-2xl">${escape_html(emoji.get(category.emoji) ?? "")}</span> <input type="text" class="input form-input" required=""${attr("value", category.emoji)}/>`);
              }
            });
            $$renderer4.push(`<!----> <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">`);
            Field($$renderer4, {
              name: "category.buttonLabel",
              children: ($$renderer5) => {
                $$renderer5.push(`<input type="text" class="input form-input" maxlength="80"${attr("placeholder", category.name || "The category name")}${attr("value", category.buttonLabel)}/>`);
              }
            });
            $$renderer4.push(`<!----> `);
            Field($$renderer4, {
              name: "category.buttonStyle",
              children: ($$renderer5) => {
                $$renderer5.select({ class: "input form-multiselect", value: category.buttonStyle }, ($$renderer6) => {
                  $$renderer6.option({ value: "" }, ($$renderer7) => {
                    $$renderer7.push(`Default`);
                  });
                  $$renderer6.push(`<!--[-->`);
                  const each_array = ensure_array_like(BUTTON_STYLES);
                  for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
                    let [style, label] = each_array[$$index];
                    $$renderer6.option({ value: style }, ($$renderer7) => {
                      $$renderer7.push(`${escape_html(label)}`);
                    });
                  }
                  $$renderer6.push(`<!--]-->`);
                });
              }
            });
            $$renderer4.push(`<!----></div>`);
          },
          $$slots: { default: true }
        }
      ]));
      $$renderer3.push(`<!----> `);
      Section($$renderer3, spread_props([
        section.access,
        {
          children: ($$renderer4) => {
            Field($$renderer4, {
              name: "category.staffRoles",
              required: !viaDashboardRole,
              group: true,
              children: ($$renderer5) => {
                RoleSelect($$renderer5, {
                  roles,
                  label: "Staff roles",
                  size: "h-44",
                  required: !viaDashboardRole,
                  disabled: viaDashboardRole,
                  get value() {
                    return category.staffRoles;
                  },
                  set value($$value) {
                    category.staffRoles = $$value;
                    $$settled = false;
                  }
                });
                $$renderer5.push(`<!----> `);
                managerOnly($$renderer5);
                $$renderer5.push(`<!---->`);
              }
            });
            $$renderer4.push(`<!----> `);
            Field($$renderer4, {
              name: "category.pingRoles",
              group: true,
              children: ($$renderer5) => {
                RoleSelect($$renderer5, {
                  roles,
                  label: "Ping roles",
                  disabled: viaDashboardRole,
                  get value() {
                    return category.pingRoles;
                  },
                  set value($$value) {
                    category.pingRoles = $$value;
                    $$settled = false;
                  }
                });
                $$renderer5.push(`<!----> `);
                managerOnly($$renderer5);
                $$renderer5.push(`<!---->`);
              }
            });
            $$renderer4.push(`<!----> `);
            Field($$renderer4, {
              name: "category.pingRoleRules",
              group: true,
              children: ($$renderer5) => {
                $$renderer5.push(`<div class="mt-2">`);
                PingRoleRules($$renderer5, {
                  roles,
                  disabled: viaDashboardRole,
                  get value() {
                    return category.pingRoleRules;
                  },
                  set value($$value) {
                    category.pingRoleRules = $$value;
                    $$settled = false;
                  }
                });
                $$renderer5.push(`<!----></div>`);
              }
            });
            $$renderer4.push(`<!---->`);
          },
          $$slots: { default: true }
        }
      ]));
      $$renderer3.push(`<!----> `);
      Section($$renderer3, spread_props([
        section.opening,
        {
          children: ($$renderer4) => {
            Field($$renderer4, {
              name: "category.openingStyle",
              children: ($$renderer5) => {
                $$renderer5.select(
                  {
                    class: "input form-multiselect",
                    value: category.openingStyle
                  },
                  ($$renderer6) => {
                    $$renderer6.option({ value: "EMBED" }, ($$renderer7) => {
                      $$renderer7.push(`Embed`);
                    });
                    $$renderer6.option({ value: "TEXT" }, ($$renderer7) => {
                      $$renderer7.push(`Plain text`);
                    });
                    $$renderer6.option({ value: "OFF" }, ($$renderer7) => {
                      $$renderer7.push(`Off`);
                    });
                  }
                );
              }
            });
            $$renderer4.push(`<!----> `);
            Field($$renderer4, {
              name: "category.openingMessage",
              required: category.openingStyle !== "OFF",
              children: ($$renderer5) => {
                $$renderer5.push(`<textarea class="input form-input"${attr("required", category.openingStyle !== "OFF", true)}${attr("disabled", category.openingStyle === "OFF", true)} rows="4" maxlength="1000">`);
                const $$body = escape_html(category.openingMessage);
                if ($$body) {
                  $$renderer5.push(`${$$body}`);
                }
                $$renderer5.push(`</textarea>`);
              }
            });
            $$renderer4.push(`<!----> <div><p class="mb-1 text-sm font-semibold">Preview</p> `);
            DiscordPreview($$renderer4, { message: openingPreview(), label: "Opening message preview" });
            $$renderer4.push(`<!----> `);
            Hint($$renderer4, {
              children: ($$renderer5) => {
                if (category.openingStyle === "OFF") {
                  $$renderer5.push(`<!--[0-->With the opening message off, only the mentions and buttons are sent.`);
                } else if (category.openingStyle === "EMBED" && serverSettings.componentsV2) {
                  $$renderer5.push(`<!--[1-->This server uses Discord's new message layout (General settings).`);
                } else {
                  $$renderer5.push("<!--[-1-->");
                }
                $$renderer5.push(`<!--]--> Placeholders are filled in with example values.`);
              }
            });
            $$renderer4.push(`<!----></div> `);
            Field($$renderer4, {
              name: "category.image",
              children: ($$renderer5) => {
                $$renderer5.push(`<input type="url" class="input form-input" placeholder="https://"${attr("value", category.image)}/>`);
              }
            });
            $$renderer4.push(`<!----> `);
            Field($$renderer4, {
              name: "category.openDm",
              children: ($$renderer5) => {
                $$renderer5.push(`<textarea class="input form-input" rows="2" maxlength="2000" placeholder="For example: We got your ticket and will reply soon.">`);
                const $$body_1 = escape_html(category.openDm);
                if ($$body_1) {
                  $$renderer5.push(`${$$body_1}`);
                }
                $$renderer5.push(`</textarea>`);
              }
            });
            $$renderer4.push(`<!---->`);
          },
          $$slots: { default: true }
        }
      ]));
      $$renderer3.push(`<!----> `);
      Section($$renderer3, spread_props([
        section.questions,
        {
          children: ($$renderer4) => {
            if (questionsState.questions.length === 0) {
              $$renderer4.push("<!--[0-->");
              Check($$renderer4, {
                name: "category.requireTopic",
                get checked() {
                  return category.requireTopic;
                },
                set checked($$value) {
                  category.requireTopic = $$value;
                  $$settled = false;
                }
              });
            } else {
              $$renderer4.push("<!--[-1-->");
              Questions($$renderer4);
              $$renderer4.push(`<!----> `);
              Field($$renderer4, {
                name: "category.customTopic",
                children: ($$renderer5) => {
                  $$renderer5.select(
                    {
                      class: "input form-multiselect font-normal",
                      value: category.customTopic
                    },
                    ($$renderer6) => {
                      $$renderer6.option({ value: null, class: "p-1" }, ($$renderer7) => {
                        $$renderer7.push(`None`);
                      });
                      $$renderer6.push(`<hr/><!--[-->`);
                      const each_array_1 = ensure_array_like(questionsState.questions);
                      for (let $$index_1 = 0, $$length = each_array_1.length; $$index_1 < $$length; $$index_1++) {
                        let q = each_array_1[$$index_1];
                        $$renderer6.option({ value: q.id, class: "p-1" }, ($$renderer7) => {
                          $$renderer7.push(`${escape_html(q.label)}`);
                        });
                      }
                      $$renderer6.push(`<!--]-->`);
                    },
                    void 0,
                    void 0,
                    void 0,
                    void 0,
                    true
                  );
                }
              });
              $$renderer4.push(`<!---->`);
            }
            $$renderer4.push(`<!--]--> `);
            if (questionsState.questions.length < 5) {
              $$renderer4.push(`<!--[0--><button type="button" class="self-start rounded-lg px-3 py-1 text-base font-medium text-green-600 transition duration-300 hover:bg-green-500/10 dark:text-green-400"><i class="fa-solid fa-circle-plus"></i> Add question</button>`);
            } else {
              $$renderer4.push("<!--[-1-->");
              Hint($$renderer4, {
                children: ($$renderer5) => {
                  $$renderer5.push(`<!---->That's all 5. Discord doesn't allow more.`);
                }
              });
            }
            $$renderer4.push(`<!--]-->`);
          },
          $$slots: { default: true }
        }
      ]));
      $$renderer3.push(`<!----> `);
      Section($$renderer3, spread_props([
        section.openers,
        {
          children: ($$renderer4) => {
            Field($$renderer4, {
              name: "category.requiredRoles",
              group: true,
              children: ($$renderer5) => {
                RoleSelect($$renderer5, {
                  roles,
                  label: "Required roles",
                  get value() {
                    return category.requiredRoles;
                  },
                  set value($$value) {
                    category.requiredRoles = $$value;
                    $$settled = false;
                  }
                });
                $$renderer5.push(`<!----> `);
                if (category.requiredRoles.length > 1) {
                  $$renderer5.push(`<!--[0--><p class="mt-1 text-sm text-orange-600 dark:text-orange-400" role="status"><i class="fa-solid fa-triangle-exclamation mr-1"></i>Members need all ${escape_html(category.requiredRoles.length)} of these roles, not just one.</p>`);
                } else {
                  $$renderer5.push("<!--[-1-->");
                }
                $$renderer5.push(`<!--]-->`);
              }
            });
            $$renderer4.push(`<!----> `);
            Field($$renderer4, {
              name: "category.blockedRoles",
              group: true,
              children: ($$renderer5) => {
                RoleSelect($$renderer5, {
                  roles,
                  label: "Blocked roles",
                  get value() {
                    return category.blockedRoles;
                  },
                  set value($$value) {
                    category.blockedRoles = $$value;
                    $$settled = false;
                  }
                });
              }
            });
            $$renderer4.push(`<!---->`);
          },
          $$slots: { default: true }
        }
      ]));
      $$renderer3.push(`<!----> `);
      Section($$renderer3, spread_props([
        section.channels,
        {
          children: ($$renderer4) => {
            Field($$renderer4, {
              name: "category.discordCategory",
              required: true,
              children: ($$renderer5) => {
                $$renderer5.select(
                  {
                    class: "input form-multiselect",
                    required: true,
                    value: category.discordCategory
                  },
                  ($$renderer6) => {
                    if (!category.discordCategory || category.discordCategory === "new") {
                      $$renderer6.push("<!--[0-->");
                      $$renderer6.option({ value: "new" }, ($$renderer7) => {
                        $$renderer7.push(`Create a new category`);
                      });
                      $$renderer6.push(` <hr/>`);
                    } else {
                      $$renderer6.push("<!--[-1-->");
                    }
                    $$renderer6.push(`<!--]--><!--[-->`);
                    const each_array_2 = ensure_array_like(channels);
                    for (let $$index_2 = 0, $$length = each_array_2.length; $$index_2 < $$length; $$index_2++) {
                      let channel = each_array_2[$$index_2];
                      $$renderer6.option({ value: channel.id, class: "p-1" }, ($$renderer7) => {
                        $$renderer7.push(`${escape_html(channel.name)}`);
                      });
                    }
                    $$renderer6.push(`<!--]-->`);
                  },
                  void 0,
                  void 0,
                  void 0,
                  void 0,
                  true
                );
              }
            });
            $$renderer4.push(`<!----> `);
            Field($$renderer4, {
              name: "category.fallbackCategories",
              group: true,
              children: ($$renderer5) => {
                RoleSelect($$renderer5, {
                  roles: channels,
                  label: "Overflow categories",
                  exclude: [category.discordCategory],
                  get value() {
                    return category.fallbackCategories;
                  },
                  set value($$value) {
                    category.fallbackCategories = $$value;
                    $$settled = false;
                  }
                });
              }
            });
            $$renderer4.push(`<!----> <div>`);
            Field($$renderer4, {
              name: "category.channelName",
              required: !isNew,
              children: ($$renderer5) => {
                $$renderer5.push(`<input type="text" class="input form-input" placeholder="ticket-{num}" maxlength="100"${attr("required", !isNew, true)}${attr("value", category.channelName)}/>`);
              }
            });
            $$renderer4.push(`<!----> `);
            if (category.channelName) {
              $$renderer4.push(`<!--[0--><p class="mb-1 mt-2 text-sm font-semibold">Preview</p> <div class="block w-full break-words rounded-md bg-blurple/20 p-3 font-mono text-sm"><i class="fa-solid fa-hashtag text-gray-500 dark:text-slate-400"></i> <span>${escape_html(channelNamePreview())}</span></div>`);
            } else {
              $$renderer4.push("<!--[-1-->");
            }
            $$renderer4.push(`<!--]--></div> `);
            Field($$renderer4, {
              name: "category.channelType",
              children: ($$renderer5) => {
                $$renderer5.select(
                  {
                    class: "input form-multiselect",
                    disabled: viaDashboardRole,
                    value: category.channelType
                  },
                  ($$renderer6) => {
                    $$renderer6.option({ value: "CHANNEL" }, ($$renderer7) => {
                      $$renderer7.push(`Channels`);
                    });
                    $$renderer6.option({ value: "THREAD" }, ($$renderer7) => {
                      $$renderer7.push(`Private threads in a channel`);
                    });
                  }
                );
                $$renderer5.push(` `);
                managerOnly($$renderer5);
                $$renderer5.push(`<!---->`);
              }
            });
            $$renderer4.push(`<!----> `);
            if (category.channelType === "THREAD") {
              $$renderer4.push("<!--[0-->");
              Field($$renderer4, {
                name: "category.threadParent",
                required: true,
                children: ($$renderer5) => {
                  $$renderer5.select(
                    {
                      class: "input form-multiselect",
                      required: true,
                      disabled: viaDashboardRole,
                      value: category.threadParent
                    },
                    ($$renderer6) => {
                      $$renderer6.option({ value: "", disabled: true }, ($$renderer7) => {
                        $$renderer7.push(`Choose a channel`);
                      });
                      $$renderer6.push(`<!--[-->`);
                      const each_array_3 = ensure_array_like(textChannels);
                      for (let $$index_3 = 0, $$length = each_array_3.length; $$index_3 < $$length; $$index_3++) {
                        let channel = each_array_3[$$index_3];
                        $$renderer6.option({ value: channel.id }, ($$renderer7) => {
                          $$renderer7.push(`# ${escape_html(channel.name)}`);
                        });
                      }
                      $$renderer6.push(`<!--]-->`);
                    }
                  );
                }
              });
            } else {
              $$renderer4.push("<!--[-1-->");
            }
            $$renderer4.push(`<!--]--> `);
            Field($$renderer4, {
              name: "category.ratelimit",
              children: ($$renderer5) => {
                $$renderer5.select(
                  {
                    class: "input form-multiselect font-normal",
                    value: category.ratelimit
                  },
                  ($$renderer6) => {
                    $$renderer6.option({ value: null, class: "p-1" }, ($$renderer7) => {
                      $$renderer7.push(`Off`);
                    });
                    $$renderer6.push(`<!--[-->`);
                    const each_array_4 = ensure_array_like(slowmodes);
                    for (let $$index_4 = 0, $$length = each_array_4.length; $$index_4 < $$length; $$index_4++) {
                      let slowmode = each_array_4[$$index_4];
                      $$renderer6.option({ value: ms(slowmode) / 1e3, class: "p-1" }, ($$renderer7) => {
                        $$renderer7.push(`${escape_html(ms(ms(slowmode), { long: true }))}`);
                      });
                    }
                    $$renderer6.push(`<!--]-->`);
                  }
                );
              }
            });
            $$renderer4.push(`<!---->`);
          },
          $$slots: { default: true }
        }
      ]));
      $$renderer3.push(`<!----> `);
      Section($$renderer3, spread_props([
        section.claiming,
        {
          children: ($$renderer4) => {
            Check($$renderer4, {
              name: "category.claiming",
              get checked() {
                return category.claiming;
              },
              set checked($$value) {
                category.claiming = $$value;
                $$settled = false;
              }
            });
            $$renderer4.push(`<!----> `);
            if (category.claiming) {
              $$renderer4.push("<!--[0-->");
              if (!(category.claimButton ?? serverSettings.claimButton)) {
                $$renderer4.push(`<!--[0--><p class="text-sm text-orange-600 dark:text-orange-400" role="status"><i class="fa-solid fa-triangle-exclamation mr-1"></i>The Claim button is off, so staff
							can only use the /claim command. Turn the button on below.</p>`);
              } else {
                $$renderer4.push("<!--[-1-->");
              }
              $$renderer4.push(`<!--]--> `);
              Field($$renderer4, {
                name: "category.claimButton",
                children: ($$renderer5) => {
                  OverrideSelect($$renderer5, {
                    label: "Claim button",
                    serverValue: serverSettings.claimButton,
                    get value() {
                      return category.claimButton;
                    },
                    set value($$value) {
                      category.claimButton = $$value;
                      $$settled = false;
                    }
                  });
                }
              });
              $$renderer4.push(`<!----> `);
              Check($$renderer4, {
                name: "category.claimHide",
                get checked() {
                  return category.claimHide;
                },
                set checked($$value) {
                  category.claimHide = $$value;
                  $$settled = false;
                }
              });
              $$renderer4.push(`<!----> `);
              Check($$renderer4, {
                name: "category.claimTakeover",
                get checked() {
                  return category.claimTakeover;
                },
                set checked($$value) {
                  category.claimTakeover = $$value;
                  $$settled = false;
                }
              });
              $$renderer4.push(`<!----> `);
              Check($$renderer4, {
                name: "category.claimReleaseLocked",
                get checked() {
                  return category.claimReleaseLocked;
                },
                set checked($$value) {
                  category.claimReleaseLocked = $$value;
                  $$settled = false;
                }
              });
              $$renderer4.push(`<!----> `);
              Field($$renderer4, {
                name: "category.claimedChannelName",
                children: ($$renderer5) => {
                  $$renderer5.push(`<input type="text" class="input form-input" maxlength="100" placeholder="Keep the name"${attr("value", category.claimedChannelName)}/>`);
                }
              });
              $$renderer4.push(`<!----> `);
              Field($$renderer4, {
                name: "category.claimedCategory",
                children: ($$renderer5) => {
                  $$renderer5.select(
                    {
                      class: "input form-multiselect",
                      value: category.claimedCategory
                    },
                    ($$renderer6) => {
                      $$renderer6.option({ value: "" }, ($$renderer7) => {
                        $$renderer7.push(`Don't move them`);
                      });
                      $$renderer6.push(`<!--[-->`);
                      const each_array_5 = ensure_array_like(channels.filter((c) => c.id !== category.discordCategory));
                      for (let $$index_5 = 0, $$length = each_array_5.length; $$index_5 < $$length; $$index_5++) {
                        let channel = each_array_5[$$index_5];
                        $$renderer6.option({ value: channel.id }, ($$renderer7) => {
                          $$renderer7.push(`${escape_html(channel.name)}`);
                        });
                      }
                      $$renderer6.push(`<!--]-->`);
                    }
                  );
                }
              });
              $$renderer4.push(`<!---->`);
            } else {
              $$renderer4.push("<!--[-1-->");
            }
            $$renderer4.push(`<!--]-->`);
          },
          $$slots: { default: true }
        }
      ]));
      $$renderer3.push(`<!----> `);
      Section($$renderer3, spread_props([
        section.closing,
        {
          children: ($$renderer4) => {
            Field($$renderer4, {
              name: "category.keepClosedFor",
              children: ($$renderer5) => {
                $$renderer5.select({ class: "input form-multiselect", value: closedChannel.mode }, ($$renderer6) => {
                  $$renderer6.option({ value: "delete" }, ($$renderer7) => {
                    $$renderer7.push(`Delete the channel`);
                  });
                  $$renderer6.option({ value: "keep" }, ($$renderer7) => {
                    $$renderer7.push(`Keep the channel until staff delete it`);
                  });
                  $$renderer6.option({ value: "timed" }, ($$renderer7) => {
                    $$renderer7.push(`Keep the channel, then delete it after a while`);
                  });
                });
              }
            });
            $$renderer4.push(`<!----> `);
            if (closedChannel.mode === "timed") {
              $$renderer4.push(`<!--[0--><label class="font-medium">Delete closed channels after <input type="text" class="input form-input" placeholder="For example 1d" required=""${attr("value", closedChannel.after)}/></label>`);
            } else {
              $$renderer4.push("<!--[-1-->");
            }
            $$renderer4.push(`<!--]--> `);
            if (closedChannel.mode !== "delete") {
              $$renderer4.push(`<!--[0--><div><p class="mb-1 text-sm font-semibold">What staff see when a ticket closes</p> `);
              DiscordPreview($$renderer4, { message: closedPreview(), label: "Closed ticket preview" });
              $$renderer4.push(`<!----></div> `);
              Field($$renderer4, {
                name: "category.closedChannelName",
                children: ($$renderer5) => {
                  $$renderer5.push(`<input type="text" class="input form-input" maxlength="100" placeholder="Keep the name"${attr("value", category.closedChannelName)}/>`);
                }
              });
              $$renderer4.push(`<!----> `);
              Field($$renderer4, {
                name: "category.closedLimit",
                children: ($$renderer5) => {
                  $$renderer5.push(`<input type="number" min="0" max="100" class="input form-input"${attr("value", category.closedLimit)}/>`);
                }
              });
              $$renderer4.push(`<!---->`);
            } else {
              $$renderer4.push("<!--[-1-->");
            }
            $$renderer4.push(`<!--]--> `);
            Field($$renderer4, {
              name: "category.closedMessage",
              children: ($$renderer5) => {
                $$renderer5.push(`<textarea class="input form-input" rows="3" maxlength="2000" placeholder="For example: Thanks for contacting us, {username}!">`);
                const $$body_2 = escape_html(category.closedMessage);
                if ($$body_2) {
                  $$renderer5.push(`${$$body_2}`);
                }
                $$renderer5.push(`</textarea>`);
              }
            });
            $$renderer4.push(`<!----> `);
            if (closedChannel.mode !== "delete") {
              $$renderer4.push("<!--[0-->");
              Field($$renderer4, {
                name: "category.reopenedMessage",
                children: ($$renderer5) => {
                  $$renderer5.push(`<textarea class="input form-input" rows="2" maxlength="2000">`);
                  const $$body_3 = escape_html(category.reopenedMessage);
                  if ($$body_3) {
                    $$renderer5.push(`${$$body_3}`);
                  }
                  $$renderer5.push(`</textarea>`);
                }
              });
            } else {
              $$renderer4.push("<!--[-1-->");
            }
            $$renderer4.push(`<!--]--> `);
            Check($$renderer4, {
              name: "category.enableFeedback",
              get checked() {
                return category.enableFeedback;
              },
              set checked($$value) {
                category.enableFeedback = $$value;
                $$settled = false;
              }
            });
            $$renderer4.push(`<!----> `);
            Field($$renderer4, {
              name: "category.onCreatorLeave",
              children: ($$renderer5) => {
                $$renderer5.select(
                  {
                    class: "input form-multiselect",
                    value: category.onCreatorLeave
                  },
                  ($$renderer6) => {
                    $$renderer6.option({ value: "CLOSE" }, ($$renderer7) => {
                      $$renderer7.push(`Close their tickets`);
                    });
                    $$renderer6.option({ value: "DELETE" }, ($$renderer7) => {
                      $$renderer7.push(`Close their tickets and delete the channels`);
                    });
                    $$renderer6.option({ value: "KEEP" }, ($$renderer7) => {
                      $$renderer7.push(`Keep their tickets open`);
                    });
                  }
                );
              }
            });
            $$renderer4.push(`<!----> `);
            Field($$renderer4, {
              name: "category.closeButton",
              children: ($$renderer5) => {
                OverrideSelect($$renderer5, {
                  label: "Close button",
                  serverValue: serverSettings.closeButton,
                  get value() {
                    return category.closeButton;
                  },
                  set value($$value) {
                    category.closeButton = $$value;
                    $$settled = false;
                  }
                });
              }
            });
            $$renderer4.push(`<!----> `);
            Field($$renderer4, {
              name: "category.archive",
              children: ($$renderer5) => {
                OverrideSelect($$renderer5, {
                  label: "Save messages",
                  serverValue: serverSettings.archive,
                  get value() {
                    return category.archive;
                  },
                  set value($$value) {
                    category.archive = $$value;
                    $$settled = false;
                  }
                });
              }
            });
            $$renderer4.push(`<!---->`);
          },
          $$slots: { default: true }
        }
      ]));
      $$renderer3.push(`<!----> `);
      Section($$renderer3, spread_props([
        section.limits,
        {
          children: ($$renderer4) => {
            Field($$renderer4, {
              name: "category.memberLimit",
              children: ($$renderer5) => {
                $$renderer5.push(`<input type="number" min="1" max="10" class="input form-input"${attr("value", category.memberLimit)}/>`);
              }
            });
            $$renderer4.push(`<!----> `);
            Field($$renderer4, {
              name: "category.roleLimits",
              group: true,
              children: ($$renderer5) => {
                $$renderer5.push(`<div class="mt-2">`);
                RoleLimits($$renderer5, {
                  roles,
                  get value() {
                    return category.roleLimits;
                  },
                  set value($$value) {
                    category.roleLimits = $$value;
                    $$settled = false;
                  }
                });
                $$renderer5.push(`<!----></div>`);
              }
            });
            $$renderer4.push(`<!----> `);
            Field($$renderer4, {
              name: "category.totalLimit",
              children: ($$renderer5) => {
                $$renderer5.push(`<input type="number" min="1" max="50" class="input form-input"${attr("value", category.totalLimit)}/>`);
              }
            });
            $$renderer4.push(`<!----> `);
            Field($$renderer4, {
              name: "category.cooldown",
              children: ($$renderer5) => {
                $$renderer5.push(`<input type="text" class="input form-input" placeholder="No wait. For example 1h"${attr("value", category.cooldown)}/>`);
              }
            });
            $$renderer4.push(`<!----> `);
            Field($$renderer4, {
              name: "category.outOfHours",
              children: ($$renderer5) => {
                $$renderer5.select({ class: "input form-multiselect", value: category.outOfHours }, ($$renderer6) => {
                  $$renderer6.option({ value: "WARN" }, ($$renderer7) => {
                    $$renderer7.push(`Open the ticket and say when staff are back`);
                  });
                  $$renderer6.option({ value: "BLOCK" }, ($$renderer7) => {
                    $$renderer7.push(`Don't let members open tickets`);
                  });
                });
              }
            });
            $$renderer4.push(`<!----> `);
            Check($$renderer4, {
              name: "category.workingHours",
              get checked() {
                return customHours;
              },
              set checked($$value) {
                customHours = $$value;
                $$settled = false;
              }
            });
            $$renderer4.push(`<!----> `);
            if (customHours) {
              $$renderer4.push(`<!--[0--><fieldset class="ml-4 grid grid-cols-1 gap-4 border-l-2 border-blurple/40 pl-4"><legend class="sr-only">Category working hours</legend> `);
              WorkingHours($$renderer4, {
                id: "category-timezones",
                get value() {
                  return category.workingHours;
                },
                set value($$value) {
                  category.workingHours = $$value;
                  $$settled = false;
                }
              });
              $$renderer4.push(`<!----></fieldset>`);
            } else {
              $$renderer4.push("<!--[-1-->");
            }
            $$renderer4.push(`<!--]-->`);
          },
          $$slots: { default: true }
        }
      ]));
      $$renderer3.push(`<!----> `);
      Section($$renderer3, spread_props([
        section.automations,
        {
          children: ($$renderer4) => {
            Field($$renderer4, {
              name: "category.staleAfter",
              children: ($$renderer5) => {
                $$renderer5.push(`<input type="text" class="input form-input"${attr("placeholder", `Same as the server (${stringify(durationToInput(serverSettings.staleAfter) || "off")})`)}${attr("value", category.staleAfter)}/>`);
              }
            });
            $$renderer4.push(`<!----> `);
            Field($$renderer4, {
              name: "category.autoClose",
              children: ($$renderer5) => {
                $$renderer5.push(`<input type="text" class="input form-input"${attr("placeholder", `Same as the server (${stringify(durationToInput(serverSettings.autoClose) || "off")})`)}${attr("value", category.autoClose)}/>`);
              }
            });
            $$renderer4.push(`<!----> `);
            Field($$renderer4, {
              name: "category.automations",
              group: true,
              children: ($$renderer5) => {
                $$renderer5.push(`<div class="mt-2">`);
                AutomationRules($$renderer5, {
                  tags,
                  get value() {
                    return category.automations;
                  },
                  set value($$value) {
                    category.automations = $$value;
                    $$settled = false;
                  }
                });
                $$renderer5.push(`<!----> `);
                if (tags.length === 0 && canOpen(data.guild, "tags")) {
                  $$renderer5.push("<!--[0-->");
                  Hint($$renderer5, {
                    children: ($$renderer6) => {
                      $$renderer6.push(`<!---->To send a tag automatically, <a${attr("href", `${base}/tags`)} class="text-blurple hover:underline">create a tag</a> first.`);
                    }
                  });
                } else {
                  $$renderer5.push("<!--[-1-->");
                }
                $$renderer5.push(`<!--]--></div>`);
              }
            });
            $$renderer4.push(`<!---->`);
          },
          $$slots: { default: true }
        }
      ]));
      $$renderer3.push(`<!----> `);
      Section($$renderer3, spread_props([
        section.extras,
        {
          children: ($$renderer4) => {
            Check($$renderer4, {
              name: "category.anonymous",
              get checked() {
                return category.anonymous;
              },
              set checked($$value) {
                category.anonymous = $$value;
                $$settled = false;
              }
            });
            $$renderer4.push(`<!----> `);
            Check($$renderer4, {
              name: "category.anonymousCreator",
              get checked() {
                return category.anonymousCreator;
              },
              set checked($$value) {
                category.anonymousCreator = $$value;
                $$settled = false;
              }
            });
            $$renderer4.push(`<!----> `);
            Check($$renderer4, {
              name: "category.suggestTags",
              get checked() {
                return category.suggestTags;
              },
              set checked($$value) {
                category.suggestTags = $$value;
                $$settled = false;
              }
            });
            $$renderer4.push(`<!----> `);
            Check($$renderer4, {
              name: "category.staffThread",
              get checked() {
                return category.staffThread;
              },
              set checked($$value) {
                category.staffThread = $$value;
                $$settled = false;
              }
            });
            $$renderer4.push(`<!----> `);
            Field($$renderer4, {
              name: "category.creatorRoles",
              group: true,
              children: ($$renderer5) => {
                $$renderer5.push(`<div class="mt-2">`);
                CreatorRoles($$renderer5, {
                  roles,
                  get value() {
                    return category.creatorRoles;
                  },
                  set value($$value) {
                    category.creatorRoles = $$value;
                    $$settled = false;
                  }
                });
                $$renderer5.push(`<!----></div>`);
              }
            });
            $$renderer4.push(`<!---->`);
          },
          $$slots: { default: true }
        }
      ]));
      $$renderer3.push(`<!----> `);
      if (!isNew) {
        $$renderer3.push(`<!--[0--><section class="flex flex-wrap items-center justify-between gap-4 rounded-xl border-2 border-red-400/60 p-5" aria-labelledby="danger-title"><div><h2 id="danger-title" class="text-lg font-bold">Delete this category</h2> <p class="text-sm text-gray-500 dark:text-slate-400">Also deletes every ticket in it, with their messages. This can't be undone. Who
							anonymous people were is still stored privately.</p></div> <button type="button"${attr("disabled", loadingDelete, true)} class="rounded-lg bg-red-500 px-5 py-2 font-medium text-white transition duration-300 hover:bg-red-600 disabled:cursor-not-allowed disabled:opacity-60"><i${attr_class(`fa-solid ${"fa-trash"}`)}></i> Delete</button></section>`);
      } else {
        $$renderer3.push("<!--[-1-->");
      }
      $$renderer3.push(`<!--]--> `);
      SaveBar($$renderer3, {
        modified: changes.modified,
        loading: loadingSubmit,
        label: isNew ? "Create category" : "Save category"
      });
      $$renderer3.push(`<!----></form></div></div>`);
    }
    do {
      $$settled = true;
      $$inner_renderer = $$renderer2.copy();
      $$render_inner($$inner_renderer);
    } while (!$$settled);
    $$renderer2.subsume($$inner_renderer);
  });
}

export { _page as default };
//# sourceMappingURL=_page.svelte.js-CEwhQ0R4.js.map
