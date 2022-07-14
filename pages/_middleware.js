import { NextResponse } from "next/server"

export async function middleware(req, next) {
    const url = req.nextUrl.clone()
    const {token} = req.cookies
    // console.log(req.cookies.token)

    if(url.pathname !== '/auth/login'){
        url.pathname = '/auth/login'
        if(token === undefined){
            return NextResponse.redirect(url)
        }else{ 
            const resUser = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/profile`, {
                method: 'GET',
                headers: {
                accept: 'application/json',
                authorization: 'Bearer ' + token,
                }
                
            })
            .catch(err => console.error(err))
            if(resUser.status === 401) return NextResponse.redirect(url)
            const user = await resUser.json()
            // console.log('user', user)
        }
    }else{
        if(token !== undefined){
            const resUser = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/profile`, {
                method: 'GET',
                headers: {
                accept: 'application/json',
                authorization: 'Bearer ' + token,
                }
                
            })
            .catch(err => console.error(err))
            if(resUser.status !== 401) return NextResponse.redirect(url.origin)
        }
    }
}