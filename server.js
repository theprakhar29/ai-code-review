import express from 'express'
import cors from 'cors'
import fetch from 'node-fetch'

const app = express()
app.use(cors())
app.use(express.json())

const API_KEY = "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"  
app.post('/api/review', async (req, res) => {
  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': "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",
      'anthropic-version': '2023-06-01'
    },
    body: JSON.stringify(req.body)
  })
  const data = await response.json()
  res.json(data)
})

app.listen(3001, () => console.log('Proxy running on http://localhost:3001'))