const router = require('express').Router();
const fs = require('fs');
const path = require('path');
const Item = require('../models/Item');
const auth = require('../middleware/auth');
const upload = require('../middleware/upload');

const removeImage = (img) => {
  if (!img) return;
  const safePath = path.resolve(__dirname, '..', img.replace(/^\/+/, ''));
  fs.unlink(safePath, () => {});
};
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const SORT_MAP = {
  newest: '-createdAt',
  oldest: 'createdAt',
  title: 'title',
  location: 'location',
};

router.get('/stats', async (_req, res) => {
  const [total, lost, found, open, claimed, resolved, recent, byCategory] = await Promise.all([
    Item.countDocuments(),
    Item.countDocuments({ type: 'lost' }),
    Item.countDocuments({ type: 'found' }),
    Item.countDocuments({ status: 'open' }),
    Item.countDocuments({ status: 'claimed' }),
    Item.countDocuments({ status: 'resolved' }),
    Item.countDocuments({ createdAt: { $gte: new Date(Date.now() - 1000 * 60 * 60 * 24 * 7) } }),
    Item.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { count: -1, _id: 1 } },
      { $limit: 6 },
    ]),
  ]);

  res.json({ total, lost, found, open, claimed, resolved, recent, byCategory });
});

// READ (list + search + filter)
router.get('/', async (req, res) => {
  const { type, category, status, q, sort = 'newest' } = req.query;
  const filter = {};
  if (type) filter.type = type;
  if (category) filter.category = category;
  if (status) filter.status = status;
  if (q) { const r = new RegExp(esc(q), 'i'); filter.$or = [{ title: r }, { description: r }, { location: r }]; }
  res.json(await Item.find(filter).populate('user', 'name').sort(SORT_MAP[sort] || SORT_MAP.newest));
});

// READ (my posts)
router.get('/mine/list', auth, async (req, res) => {
  res.json(await Item.find({ user: req.userId }).populate('user', 'name').sort('-createdAt'));
});

// READ (saved items)
router.get('/saved/list', auth, async (req, res) => {
  res.json(await Item.find({ savedBy: req.userId }).populate('user', 'name').sort('-createdAt'));
});

// SAVE/UNSAVE item
router.post('/:id/favorite', auth, async (req, res) => {
  try {
    const item = await Item.findById(req.params.id);
    if (!item) return res.status(404).json({ message: 'Item not found' });
    const alreadySaved = item.savedBy.some((id) => String(id) === req.userId);
    item.savedBy = alreadySaved
      ? item.savedBy.filter((id) => String(id) !== req.userId)
      : [...item.savedBy.map((id) => String(id)), req.userId];
    await item.save();
    res.json({ saved: !alreadySaved, count: item.savedBy.length });
  } catch (e) { res.status(400).json({ message: e.message }); }
});

// READ (one)
router.get('/:id', async (req, res) => {
  try {
    const item = await Item.findById(req.params.id).populate('user', 'name').populate('comments.user', 'name');
    if (!item) return res.status(404).json({ message: 'Item not found' });
    res.json(item);
  } catch { res.status(404).json({ message: 'Item not found' }); }
});

router.post('/:id/comments', auth, async (req, res) => {
  try {
    const item = await Item.findById(req.params.id);
    if (!item) return res.status(404).json({ message: 'Item not found' });
    const text = String(req.body.text || '').trim();
    if (!text) return res.status(400).json({ message: 'Comment cannot be empty' });
    item.comments.push({ user: req.userId, text });
    await item.save();
    const savedItem = await Item.findById(item._id).populate('comments.user', 'name');
    const comment = savedItem.comments[savedItem.comments.length - 1];
    res.status(201).json(comment);
  } catch (e) { res.status(400).json({ message: e.message }); }
});

// CREATE
router.post('/', auth, upload.single('image'), async (req, res) => {
  try {
    const { status, user, ...fields } = req.body;
    const item = await Item.create({ ...fields, user: req.userId, image: req.file ? `/uploads/${req.file.filename}` : '' });
    res.status(201).json(item);
  } catch (e) { res.status(400).json({ message: e.message }); }
});

// UPDATE (owner only)
router.put('/:id', auth, upload.single('image'), async (req, res) => {
  try {
    const item = await Item.findById(req.params.id);
    if (!item) return res.status(404).json({ message: 'Item not found' });
    if (String(item.user) !== req.userId) return res.status(403).json({ message: 'You can only edit your own posts' });
    const { user, _id, image, ...fields } = req.body;
    Object.assign(item, fields);
    if (req.file) { removeImage(item.image); item.image = `/uploads/${req.file.filename}`; }
    await item.save();
    res.json(item);
  } catch (e) { res.status(400).json({ message: e.message }); }
});

// DELETE (owner only)
router.delete('/:id', auth, async (req, res) => {
  try {
    const item = await Item.findById(req.params.id);
    if (!item) return res.status(404).json({ message: 'Item not found' });
    if (String(item.user) !== req.userId) return res.status(403).json({ message: 'You can only delete your own posts' });
    removeImage(item.image);
    await item.deleteOne();
    res.json({ message: 'Item deleted' });
  } catch (e) { res.status(400).json({ message: e.message }); }
});

module.exports = router;
