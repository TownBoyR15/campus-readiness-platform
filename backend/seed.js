const dns = require("dns")
dns.setServers(["1.1.1.1", "8.8.8.8"])
require("dotenv").config({ path: require("path").join(__dirname, ".env") })

const pool = require('./db')

const questions = [
  { question: "If 2x + 3 = 11, what is the value of x?", options: ["2", "3", "4", "5"], answer: "4", category: "aptitude", difficulty: 1 },
  { question: "Which data structure uses LIFO?", options: ["Queue", "Stack", "Array", "LinkedList"], answer: "Stack", category: "technical", difficulty: 1 },
  { question: "What is 15% of 200?", options: ["20", "25", "30", "35"], answer: "30", category: "aptitude", difficulty: 1 },
  { question: "Choose the correct spelling:", options: ["Accomodate", "Accommodate", "Acommodate", "Acomodate"], answer: "Accommodate", category: "verbal", difficulty: 1 },
  { question: "A train travels 60 km in 1 hour. How far in 2.5 hours?", options: ["120 km", "130 km", "150 km", "160 km"], answer: "150 km", category: "aptitude", difficulty: 1 },
  { question: "What does HTML stand for?", options: ["Hyper Text Markup Language", "High Text Machine Language", "Hyper Transfer Markup Language", "None of these"], answer: "Hyper Text Markup Language", category: "technical", difficulty: 1 },
  { question: "If a = 5 and b = 3, what is a² - b²?", options: ["14", "16", "18", "20"], answer: "16", category: "aptitude", difficulty: 2 },
  { question: "Which is NOT a programming language?", options: ["Python", "Java", "HTML", "C++"], answer: "HTML", category: "technical", difficulty: 1 },
  { question: "Find the odd one out: Apple, Mango, Carrot, Banana", options: ["Apple", "Mango", "Carrot", "Banana"], answer: "Carrot", category: "logical", difficulty: 1 },
  { question: "What is the time complexity of binary search?", options: ["O(n)", "O(n²)", "O(log n)", "O(1)"], answer: "O(log n)", category: "technical", difficulty: 2 },
  { question: "A shopkeeper buys for Rs 80 sells for Rs 100. Profit %?", options: ["20%", "25%", "15%", "10%"], answer: "25%", category: "aptitude", difficulty: 2 },
  { question: "Which planet is closest to the sun?", options: ["Venus", "Earth", "Mercury", "Mars"], answer: "Mercury", category: "logical", difficulty: 1 },
  { question: "What does CPU stand for?", options: ["Central Process Unit", "Central Processing Unit", "Computer Personal Unit", "Core Processing Unit"], answer: "Central Processing Unit", category: "technical", difficulty: 1 },
  { question: "If today is Monday, what day after 100 days?", options: ["Monday", "Tuesday", "Wednesday", "Thursday"], answer: "Wednesday", category: "logical", difficulty: 2 },
  { question: "Synonym of ABUNDANT:", options: ["Scarce", "Plentiful", "Empty", "Rare"], answer: "Plentiful", category: "verbal", difficulty: 1 },
  { question: "Output of 5 % 2 in programming?", options: ["2", "2.5", "1", "0"], answer: "1", category: "technical", difficulty: 1 },
  { question: "Average of 10, 20, 30, 40, 50?", options: ["25", "30", "35", "40"], answer: "30", category: "aptitude", difficulty: 1 },
  { question: "Which is a primary color?", options: ["Green", "Orange", "Purple", "Red"], answer: "Red", category: "logical", difficulty: 1 },
  { question: "What does RAM stand for?", options: ["Random Access Memory", "Read Access Memory", "Random Array Memory", "Read Array Memory"], answer: "Random Access Memory", category: "technical", difficulty: 1 },
  { question: "Antonym of TRANSPARENT:", options: ["Clear", "Obvious", "Opaque", "Bright"], answer: "Opaque", category: "verbal", difficulty: 1 }
]

async function main() {
  const client = await pool.connect()
  try {
    console.log('Seeding questions...')
    await client.query('DELETE FROM questions')
    for (const q of questions) {
      await client.query(
        'INSERT INTO questions (question, options, answer, category, difficulty) VALUES ($1, $2, $3, $4, $5)',
        [q.question, q.options, q.answer, q.category, q.difficulty]
      )
    }
    console.log('20 questions seeded successfully ✅')
  } catch (err) {
    console.log('Seed error:', err.message)
  } finally {
    client.release()
    pool.end()
  }
}

main()