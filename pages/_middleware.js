import { NextResponse } from "next/server"

export async function middleware(req, next) {
    const url = req.nextUrl.clone()
    const {token} = req.cookies
    // console.log(req.cookies.token)

    const PUBLIC_FILE = /\.(.*)$/;
    const isPublicFiles = PUBLIC_FILE.test(req.nextUrl.pathname);


    if(url.pathname !== '/auth/login' && !isPublicFiles){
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
    }else if(!isPublicFiles){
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

    return NextResponse.next()
}