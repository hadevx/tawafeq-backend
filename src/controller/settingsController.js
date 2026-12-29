const SiteSetting = require('../models/SiteSetting');

async function getAvatarStyle(req, res, next) {
  try {
    const setting = await SiteSetting.findById('site').select('avatarStyle').lean();
    return res.json({ style: setting?.avatarStyle || 'image' });
  } catch (error) {
    return next(error);
  }
}

async function updateAvatarStyle(req, res, next) {
  try {
    const { style } = req.body || {};
    if (style !== 'initial' && style !== 'image') {
      return res.status(400).json({ error: 'invalid_avatar_style' });
    }

    const setting = await SiteSetting.findByIdAndUpdate(
      'site',
      { $set: { avatarStyle: style } },
      { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
    )
      .select('avatarStyle')
      .lean();

    return res.json({ style: setting.avatarStyle });
  } catch (error) {
    return next(error);
  }
}

module.exports = { getAvatarStyle, updateAvatarStyle };
