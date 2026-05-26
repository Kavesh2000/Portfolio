import React, { useState, useEffect, useRef } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import TextField from '@mui/material/TextField';
import Button from '@mui/material/Button';
import MenuItem from '@mui/material/MenuItem';
import Paper from '@mui/material/Paper';

const departments = [
  'ICT',
  'HR',
  'Finance',
  'Operations',
  'Customer Service',
  'Legal',
  'Security',
];

const LOCAL_KEY = 'internalChatMessages';

function getStoredMessages() {
  try {
    return JSON.parse(localStorage.getItem(LOCAL_KEY)) || [];
  } catch {
    return [];
  }
}

function setStoredMessages(messages) {
  localStorage.setItem(LOCAL_KEY, JSON.stringify(messages));
}

const InternalChat = () => {
  const [selectedDept, setSelectedDept] = useState('All');
  const [message, setMessage] = useState('');
  const [messages, setMessages] = useState(getStoredMessages());
  const messagesEndRef = useRef(null);

  useEffect(() => {
    setStoredMessages(messages);
  }, [messages]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = () => {
    if (!message.trim()) return;
    const newMsg = {
      text: message,
      department: selectedDept,
      timestamp: new Date().toLocaleString(),
    };
    setMessages([...messages, newMsg]);
    setMessage('');
  };

  const filteredMessages = selectedDept === 'All'
    ? messages
    : messages.filter(m => m.department === selectedDept);

  return (
    <Box maxWidth={600} mx="auto" mt={4}>
      <Typography variant="h5" mb={2} fontWeight={700} color="primary.dark">
        Internal Chat
      </Typography>
      <Paper sx={{ p: 2, mb: 2, minHeight: 300, maxHeight: 400, overflowY: 'auto' }}>
        {filteredMessages.length === 0 && (
          <Typography color="text.secondary">No messages yet.</Typography>
        )}
        {filteredMessages.map((msg, idx) => (
          <Box key={idx} mb={1}>
            <Typography variant="caption" color="text.secondary">
              [{msg.department}] {msg.timestamp}
            </Typography>
            <Typography>{msg.text}</Typography>
          </Box>
        ))}
        <div ref={messagesEndRef} />
      </Paper>
      <Box display="flex" gap={1}>
        <TextField
          select
          label="Department"
          value={selectedDept}
          onChange={e => setSelectedDept(e.target.value)}
          sx={{ minWidth: 120 }}
        >
          <MenuItem value="All">All</MenuItem>
          {departments.map(dept => (
            <MenuItem key={dept} value={dept}>{dept}</MenuItem>
          ))}
        </TextField>
        <TextField
          label="Message"
          value={message}
          onChange={e => setMessage(e.target.value)}
          fullWidth
          onKeyDown={e => { if (e.key === 'Enter') handleSend(); }}
        />
        <Button variant="contained" onClick={handleSend}>Send</Button>
      </Box>
    </Box>
  );
};

export default InternalChat;
