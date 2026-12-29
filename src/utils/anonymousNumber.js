const crypto = require('node:crypto');
const AnonymousNumber = require('../models/AnonymousNumber');
const Comment = require('../models/Comment');
const Post = require('../models/Post');

async function nextAnonymousNumber() {
  for (let attempt = 0; attempt < 100; attempt += 1) {
    const number = crypto.randomInt(100000, 1000000);
    const [reserved, existingPost, existingComment] = await Promise.all([
      AnonymousNumber.exists({ _id: number }),
      Post.exists({ anonymousNumber: number }),
      Comment.exists({ anonymousNumber: number }),
    ]);

    if (reserved || existingPost || existingComment) {
      continue;
    }

    try {
      await AnonymousNumber.create({ _id: number });
      return number;
    } catch (error) {
      if (error.code !== 11000) {
        throw error;
      }
    }
  }

  throw new Error('unable_to_allocate_unique_anonymous_number');
}

async function ensureAnonymousNumbers(Model, documents) {
  await Promise.all(
    documents.map(async (document) => {
      if (
        document.name ||
        (Number.isInteger(document.anonymousNumber) && document.anonymousNumberRandomized)
      ) {
        return;
      }

      const anonymousNumber = await nextAnonymousNumber();
      const updated = await Model.findOneAndUpdate(
        {
          _id: document._id,
          anonymousNumberRandomized: { $ne: true },
        },
        { $set: { anonymousNumber, anonymousNumberRandomized: true } },
        { new: true }
      )
        .select('anonymousNumber anonymousNumberRandomized')
        .lean();

      if (updated) {
        document.anonymousNumber = updated.anonymousNumber;
        return;
      }

      const persisted = await Model.findById(document._id)
        .select('anonymousNumber anonymousNumberRandomized')
        .lean();
      document.anonymousNumber = persisted?.anonymousNumber;
      document.anonymousNumberRandomized = persisted?.anonymousNumberRandomized;
    })
  );

  return documents;
}

module.exports = { ensureAnonymousNumbers, nextAnonymousNumber };
