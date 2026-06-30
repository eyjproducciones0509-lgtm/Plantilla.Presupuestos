const UI = {
  query(selector) {
    return document.querySelector(selector);
  },
  queryAll(selector) {
    return Array.from(document.querySelectorAll(selector));
  }
};
