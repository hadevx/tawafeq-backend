const postIdPattern = /^[a-f\d]{24}$/i;
const contactDetailsPattern =
  /https?:|www\.|\S+@\S+\.\S|[\d\u0660-\u0669][\d\u0660-\u0669\s-]{6,}/i;

function containsContactDetails(value) {
  return contactDetailsPattern.test(value);
}

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function isValidPostId(id) {
  return postIdPattern.test(id);
}

module.exports = { containsContactDetails, escapeRegex, isValidPostId };
