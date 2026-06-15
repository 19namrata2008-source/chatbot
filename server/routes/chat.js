const express = require('express');
const { v4: uuidv4 } = require('uuid');
const Conversation = require('../models/Conversation');
const { generateResponse } = require('../services/gemini');
const { connectDB, getConnectionStatus } = require('../config/db');

const router = express.Router();

// Check DB connection before all routes
router.use(async (req, res, next) => {
  await connectDB();
  
  if (!getConnectionStatus()) {
    return res.status(503).json({
      error: 'Database is not connected. Please check MongoDB Atlas configuration.'
    });
  }
  next();
});

// POST /api/chat/message — Send message & get AI response
router.post('/message', async (req, res) => {
  try {
    const { conversationId, message } = req.body;

    if (!message || typeof message !== 'string' || !message.trim()) {
      return res.status(400).json({ error: 'Message is required.' });
    }

    const trimmed = message.trim().slice(0, 5000);
    let conversation;

    if (conversationId) {
      conversation = await Conversation.findOne({ conversationId });
    }

    // Create new conversation if none exists
    if (!conversation) {
      const newId = conversationId || uuidv4();
      const title = trimmed.length > 40 ? trimmed.slice(0, 40) + '…' : trimmed;
      conversation = new Conversation({
        conversationId: newId,
        title,
        messages: []
      });
    }

    // Add user message
    conversation.messages.push({ role: 'user', content: trimmed });

    // Build history for Gemini
    const history = conversation.messages.map(m => ({
      role: m.role,
      content: m.content
    }));

    // Get AI response
    const aiResponse = await generateResponse(history);

    // Add assistant message
    conversation.messages.push({ role: 'assistant', content: aiResponse });
    await conversation.save();

    res.json({
      conversationId: conversation.conversationId,
      reply: aiResponse,
      title: conversation.title
    });
  } catch (error) {
    console.error('Chat error:', error.message);
    res.status(500).json({
      error: 'Something went wrong. Please try again.'
    });
  }
});

// GET /api/chat/conversations — List all conversations
router.get('/conversations', async (req, res) => {
  try {
    const conversations = await Conversation.find({})
      .select('conversationId title updatedAt')
      .sort({ updatedAt: -1 })
      .lean();

    res.json(conversations);
  } catch (error) {
    console.error('Fetch conversations error:', error.message);
    res.status(500).json({ error: 'Failed to load conversations.' });
  }
});

// POST /api/chat/conversations — Create a new empty conversation
router.post('/conversations', async (req, res) => {
  try {
    const conversation = new Conversation({
      conversationId: uuidv4(),
      title: 'New Conversation',
      messages: []
    });
    await conversation.save();
    res.status(201).json({
      conversationId: conversation.conversationId,
      title: conversation.title
    });
  } catch (error) {
    console.error('Create conversation error:', error.message);
    res.status(500).json({ error: 'Failed to create conversation.' });
  }
});

// GET /api/chat/conversations/:id — Get full conversation
router.get('/conversations/:id', async (req, res) => {
  try {
    const conversation = await Conversation.findOne({
      conversationId: req.params.id
    }).lean();

    if (!conversation) {
      return res.status(404).json({ error: 'Conversation not found.' });
    }

    res.json(conversation);
  } catch (error) {
    console.error('Fetch conversation error:', error.message);
    res.status(500).json({ error: 'Failed to load conversation.' });
  }
});

// DELETE /api/chat/conversations/:id — Delete a conversation
router.delete('/conversations/:id', async (req, res) => {
  try {
    const result = await Conversation.findOneAndDelete({
      conversationId: req.params.id
    });

    if (!result) {
      return res.status(404).json({ error: 'Conversation not found.' });
    }

    res.json({ message: 'Conversation deleted.' });
  } catch (error) {
    console.error('Delete conversation error:', error.message);
    res.status(500).json({ error: 'Failed to delete conversation.' });
  }
});

module.exports = router;
