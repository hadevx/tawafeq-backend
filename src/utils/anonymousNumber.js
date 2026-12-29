const Counter = require('../models/Counter');

async function nextAnonymousNumber() {
  const counter = await Counter.findOneAndUpdate(
    { _id: 'anonymousNumber' },
    { $inc: { value: 1 } },
    { new: true, upsert: true, setDefaultsOnInsert: true }
  ).lean();

  return counter.value;
}

async function ensureAnonymousNumbers(Model, documents) {
  await Promise.all(
    documents.map(async (document) => {
      if (document.name || Number.isInteger(document.anonymousNumber)) {
        return;
      }

      const anonymousNumber = await nextAnonymousNumber();
      const updated = await Model.findOneAndUpdate(
        {
          _id: document._id,
          $or: [
            { anonymousNumber: { $exists: false } },
            { anonymousNumber: null },
          ],
        },
        { $set: { anonymousNumber } },
        { new: true }
      )
        .select('anonymousNumber')
        .lean();

      if (updated) {
        document.anonymousNumber = updated.anonymousNumber;
        return;
      }

      const persisted = await Model.findById(document._id)
        .select('anonymousNumber')
        .lean();
      document.anonymousNumber = persisted?.anonymousNumber;
    })
  );

  return documents;
}

module.exports = { ensureAnonymousNumbers, nextAnonymousNumber };
