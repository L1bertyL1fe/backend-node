import test from 'node:test'
import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { once } from 'node:events'
import { rmSync } from 'node:fs'
import { DatabaseSync } from 'node:sqlite'
import { readFileSync } from 'node:fs'

test('Путь от регистрации до удаления отзыва', async t => {
  const file = randomUUID()+'.db'
  process.env.DATABASE_URL = 'file:./'+file
  process.env.JWT_SECRET = randomUUID()
  const sql = new DatabaseSync('prisma/'+file)
  sql.exec(readFileSync('prisma/migrations/001_init/migration.sql','utf8'))
  sql.exec(readFileSync('prisma/migrations/002_package/migration.sql','utf8'))
  sql.close()
  const {db} = await import('./dist/db.js')
  await import('./dist/routes.js')
  const {app} = await import('./dist/app.js')
  const server = app.listen(0,'127.0.0.1')
  t.after(async () => {
    server.close()
    await db.$disconnect()
    rmSync('prisma/'+file,{force:true,maxRetries:3})
  })
  await once(server,'listening')
  const url = 'http://127.0.0.1:'+server.address().port+'/api'
  async function call(method,path,status,token='',data) {
    const response = await fetch(url+path,{method,headers:{
      'Content-Type':'application/json',Authorization:'Bearer '+token
    },body:JSON.stringify(data)})
    const body = await response.text()
    assert.equal(response.status,status,method+' '+path+' '+body)
    if (response.headers.get('content-type')?.includes('json')) return JSON.parse(body)
  }
  await call('GET','/health',200)
  async function account(email) {
    const data = {email,password:randomUUID()}
    await call('POST','/auth/register',400,'',{...data,admin:true})
    await call('POST','/auth/register',201,'',data)
    await call('POST','/auth/register',409,'',data)
    await call('POST','/auth/login',401,'',{...data,password:randomUUID()})
    return (await call('POST','/auth/login',200,'',data)).token
  }
  const user = await account('user@example.org')
  const admin = await account('admin@example.org')
  await db.user.update({where:{email:'admin@example.org'},data:{admin:true}})
  const tour = {title:'Казань',country:'Россия',image:'https://example.org/a.jpg',description:'Тур',price:5000,hotel:'Hotel',stars:4,nights:3,meal:'half',flight:true,adults:2}
  for(const bad of [{stars:6},{nights:0},{meal:'bad'},{hotel:' '},{flight:1},{adults:0}])
    await call('POST','/tours',400,admin,{...tour,...bad})
  await call('POST','/tours',401,'',tour)
  await call('POST','/tours',403,user,tour)
  await call('POST','/tours',201,admin,tour)
  assert.equal((await call('GET','/tours?country=Italy',200)).length,0)
  await call('POST','/bookings',400,user,{tourId:1,date:'2020-01-01'})
  await call('POST','/bookings',201,user,{tourId:1,date:'2099-01-01'})
  await call('PATCH','/tours/1',200,admin,{price:6000})
  assert.equal((await call('GET','/bookings',200,user))[0].price,5000)
  assert.deepEqual(await call('GET','/bookings',200,admin),[])
  const path = '/admin/bookings'
  await call('GET',path,403,user)
  assert.equal((await call('GET',path,200,admin)).length,1)
  const review = {bookingId:1,rating:5,text:'Отлично'}
  await call('POST','/reviews',403,user,review)
  await call('PATCH',path+'/1',409,admin,{status:'COMPLETED'})
  for (const status of ['CONFIRMED','COMPLETED']) await call('PATCH',path+'/1',200,admin,{status})
  await call('POST','/reviews',403,admin,review)
  await call('POST','/reviews',400,user,{...review,rating:6})
  await call('POST','/reviews',201,user,review)
  await call('POST','/reviews',409,user,review)
  assert.equal((await call('GET','/tours/1',200)).reviews[0].rating,5)
  await call('DELETE','/reviews/1',403,user)
  await call('DELETE','/reviews/1',204,admin)
  await call('DELETE','/tours/1',204,admin)
  await call('GET','/tours/1',404)
  assert.equal((await call('GET','/bookings',200,user)).length,1)
})

