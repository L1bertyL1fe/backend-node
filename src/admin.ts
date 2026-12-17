import { db } from './db.js'
const email = process.argv[2]?.trim().toLowerCase()
if (!email) throw Error('Укажите почту зарегистрированного пользователя')
await db.user.update({where:{email},data:{admin:true}})
console.log('Назначен администратор', email)
