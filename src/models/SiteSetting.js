const mongoose = require('mongoose');

const siteSettingSchema = new mongoose.Schema(
  {
    _id: {
      type: String,
      default: 'site',
    },
    avatarStyle: {
      type: String,
      enum: ['initial', 'image'],
      default: 'image',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('SiteSetting', siteSettingSchema);
