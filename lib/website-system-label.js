'use strict';

// Keep stored strategy identities and execution/publication contracts intact.
function websiteSystemLabel(label) {
  return typeof label === 'string' && /^SMIO_RSI Demo$/i.test(label.trim()) ? 'SMIO' : label;
}

module.exports = { websiteSystemLabel };
