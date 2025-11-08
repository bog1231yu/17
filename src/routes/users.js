const express = require('express');
const isAuth = require('../middleware/isAuth');
const User = require('../models/User');
const Blog = require('../models/Blog');

const router = express.Router();

// Delete current user and blogs
router.delete('/me', isAuth, async (req, res) => {
  try {
    const userId = req.user.id;

    // delete  blogs 
    await Blog.deleteMany({ author: userId });

    // delete user
    await User.findByIdAndDelete(userId);

    res.json({ message: 'User and associated blogs deleted' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
