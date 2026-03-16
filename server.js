const express = require('express');
const mongoose = require('mongoose');
const path = require('path');
const app = express();

mongoose.connect('mongodb://127.0.0.1:27017/radaWebsiteDB')
  .then(() => console.log('С MongoDB все оке :)'))
  .catch(err => console.error('Что-то не так :(', err));

const contactSchema = new mongoose.Schema({
  user_name: String,
  user_tg: String,
  user_email: String,
  user_phone: String,
  message_subject: String,
  user_message: String,
  wait: String,
  opinion: [String],
  date: { type: Date, default: Date.now }
});

const Contact = mongoose.model('Contact', contactSchema);

app.set('view engine', 'ejs');
app.use(express.static('public'));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.get('/contact', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'contact.html'));
});

app.post('/submit', async (req, res) => {
  try {
    const opinion = [];
    if (req.body.fotki1) opinion.push('Красивые фоточки');
    if (req.body.fotki2) opinion.push('Полезные ссылки');

    const contact = new Contact({
      user_name: req.body.user_name,
      user_tg: req.body.user_tg,
      user_email: req.body.user_email,
      user_phone: req.body.user_phone,
      message_subject: req.body.message_subject,
      user_message: req.body.user_message,
      wait: req.body.wait,
      opinion: opinion
    });
    
    await contact.save();
    console.log('Данные сохранены:', contact);
    
    res.redirect('/data');
  } catch (error) {
    console.error(error);
    res.status(500).send('Ошибка при сохранении');
  }
});

app.get('/data', async (req, res) => {
  try {
    const contacts = await Contact.find().sort({ date: -1 });
    res.render('data', { contacts: contacts });
  } catch (error) {
    res.status(500).send('Ошибка при получении данных');
  }
});

const PORT = 3000;
app.listen(PORT, () => {
  console.log(`Сервер запущен: http://localhost:${PORT}`);
});