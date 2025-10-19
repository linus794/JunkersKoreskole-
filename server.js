// server.js
const express = require('express');
const axios = require('axios');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static('public')); // hvis du lægger index.html i public/

// Sæt webhook-URL her (SKIFT hvis du senere roterer)
const DISCORD_WEBHOOK_URL = "https://discord.com/api/webhooks/1417062555418886144/Z6G3aV8Px-xOTseldZ8f9-Goh9Vs3pGmyB2di8RwmS80CBc4W-OYmTUDI5mYFNRhBGE9";

// Basic rate limit / abuse protection (simpel)
// I produktion bør du bruge en proper rate-limiter som express-rate-limit
let lastTs = 0;
const MIN_INTERVAL_MS = 1000; // 1 request per sekund fra hele serveren

app.post('/send', async (req, res) => {
  try {
    const now = Date.now();
    if (now - lastTs < MIN_INTERVAL_MS) {
      return res.status(429).send('For mange forespørgsler, prøv igen om lidt.');
    }
    lastTs = now;

    const { name, age, license, message } = req.body || {};

    if (!name || !age || !license) {
      return res.status(400).send('Manglende felter.');
    }

    // Byg embed til Discord for pæn besked
    const embed = {
      title: "Ny tilmelding – Junkers Køreskole",
      color: 3447003,
      fields: [
        { name: "Navn", value: String(name), inline: true },
        { name: "Alder", value: String(age), inline: true },
        { name: "Ønske om kørekort", value: String(license), inline: true },
        { name: "Besked", value: message && message.length ? String(message) : "Ingen besked" }
      ],
      timestamp: new Date().toISOString()
    };

    // Post til Discord webhook
    await axios.post(DISCORD_WEBHOOK_URL, {
      embeds: [embed]
    }, {
      headers: { 'Content-Type': 'application/json' }
    });

    return res.status(200).send('OK');
  } catch (err) {
    console.error('Webhook error:', err.response ? err.response.data : err.message);
    return res.status(500).send('Fejl ved afsendelse til webhook.');
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server kører på port ${PORT}`));
