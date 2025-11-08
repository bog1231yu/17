const express = require('express');
const isAuth = require('../middleware/isAuth');
const Blog = require('../models/Blog');
const User = require('../models/User');
const { createBlogSchema, updateBlogSchema } = require('../validators/blog');

const router = express.Router();

router.use(isAuth);

router.get('/', async (req, res) => {
  try {
    const blogs = await Blog.find().populate('author', 'fullName email');
    res.json(blogs);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get one
router.get('/:id', async (req, res) => {
  try {
    const blog = await Blog.findById(req.params.id).populate('author', 'fullName email');
    if (!blog) return res.status(404).json({ message: 'Not found' });
    res.json(blog);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// Create
router.post('/', async (req, res) => {
  try {
    const { error, value } = createBlogSchema.validate(req.body);
    if (error) return res.status(400).json({ message: error.details[0].message });

    const blog = new Blog({ ...value, author: req.user.id });
    await blog.save();

    await User.findByIdAndUpdate(req.user.id, { $push: { blogs: blog._id } });

    res.status(201).json(blog);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update  owner
router.put('/:id', async (req, res) => {
  try {
    const { error, value } = updateBlogSchema.validate(req.body);
    if (error) return res.status(400).json({ message: error.details[0].message });

    const blog = await Blog.findById(req.params.id);
    if (!blog) return res.status(404).json({ message: 'Not found' });
    if (blog.author.toString() !== req.user.id) return res.status(403).json({ message: 'Forbidden' });

    Object.assign(blog, value);
    await blog.save();
    res.json(blog);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// Delete  owner
router.delete('/:id', async (req, res) => {
  try {
    const blog = await Blog.findById(req.params.id);
    if (!blog) return res.status(404).json({ message: 'Not found' });
    if (blog.author.toString() !== req.user.id) return res.status(403).json({ message: 'Forbidden' });

    await blog.deleteOne();

    await User.findByIdAndUpdate(req.user.id, { $pull: { blogs: blog._id } });

    res.json({ message: 'Deleted' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
