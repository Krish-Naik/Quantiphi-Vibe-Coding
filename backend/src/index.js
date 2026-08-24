import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import subscriptionRoutes from './routes/subscriptions.js'

dotenv.config()

const app = express()
const PORT = process.env.PORT || 3000

app.use(cors())
app.use(express.json())

app.get('/api/v1/health', (req, res) => {
  res.json({ status: 'ok' })
})

app.use('/api/v1', subscriptionRoutes)

// Error Handler Middleware
app.use((err, req, res, next) => {
  console.error(err.stack)
    if (err.name === 'ZodError') {
    return res.status(400).json({
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Invalid request data',
        fields: err.issues
      }
    })
  }
  res.status(500).json({
    error: {
      code: 'INTERNAL_SERVER_ERROR',
      message: 'An unexpected error occurred'
    }
  })
})

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`)
})
