const Joi = require('joi');

const createBlogSchema = Joi.object({
  title: Joi.string().min(1).max(200).required(),
  content: Joi.string().min(1).required()
});

const updateBlogSchema = Joi.object({
  title: Joi.string().min(1).max(200).optional(),
  content: Joi.string().min(1).optional()
}).or('title', 'content');

module.exports = { createBlogSchema, updateBlogSchema };
