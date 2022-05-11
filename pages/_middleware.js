
// import { NextFetchEvent, NextRequest } from 'next/server'

export default function middleware(req, next) {
    //   return new Response('Hello, world!')
    const cookie = req.cookies['token']

    console.log('asd')
    return next
}