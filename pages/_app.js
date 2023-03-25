import React from "react";
import ReactDOM from "react-dom";
import App from "next/app";
import Head from "next/head";
import Router from "next/router";
import UserContext from "contexts/UserContext";
import { parseCookies } from "nookies";

import PageChange from "components/PageChange/PageChange.js";

import "@fortawesome/fontawesome-free/css/all.min.css";
// import 'bootstrap/dist/css/bootstrap.min.css';
// import "../styles/globals.css";
// import "tailwindcss/tailwind.css";
import "../styles/tailwind.css";

Router.events.on("routeChangeStart", (url) => {
  console.log(`Loading: ${url}`);
  document.body.classList.add("body-page-transition");
  ReactDOM.render(
    <PageChange path={url} />,
    document.getElementById("page-transition")
  );
});
Router.events.on("routeChangeComplete", () => {
  ReactDOM.unmountComponentAtNode(document.getElementById("page-transition"));
  document.body.classList.remove("body-page-transition");
});
Router.events.on("routeChangeError", () => {
  ReactDOM.unmountComponentAtNode(document.getElementById("page-transition"));
  document.body.classList.remove("body-page-transition");
});

// console.log = () => {}

export default class MyApp extends App {

  constructor(props){
    super(props)
    this.state = {
      user: null
    }
  }
  

  async componentDidMount() {
    let comment = document.createComment(`

=========================================================
* Notus NextJS - v1.1.0 based on Tailwind Starter Kit by Creative Tim
=========================================================

* Product Page: https://www.creative-tim.com/product/notus-nextjs
* Copyright 2021 Creative Tim (https://www.creative-tim.com)
* Licensed under MIT (https://github.com/creativetimofficial/notus-nextjs/blob/main/LICENSE.md)

* Tailwind Starter Kit Page: https://www.creative-tim.com/learning-lab/tailwind-starter-kit/presentation

* Coded by Creative Tim

=========================================================

* The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.

    `);
    document.insertBefore(comment, document.documentElement);
    
    const cookies = parseCookies()

    // console.log(window.location.pathname)
    if(window.location.pathname !== '/auth/login')
    {
      const resUser = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/profile`, {
          method: 'GET',
          headers: {
          accept: 'application/json',
          authorization: 'Bearer ' + cookies.token,
          }
          
      })
      .catch(err => console.error(err))
      if(resUser.status === 401) return Router.push('/auth/login')
      const user = await resUser.json()
      this.setState({
        ...this.state,
        user: user.data,
      })
    }


  }
  static async getInitialProps({ Component, router, ctx }) {
    let pageProps = {};

    if (Component.getInitialProps) {
      pageProps = await Component.getInitialProps(ctx);
    }

    return { pageProps };
  }
  
  render() {
    const { Component, pageProps } = this.props;

    const Layout = Component.layout || (({ children }) => <>{children}</>);

    return (
      <React.Fragment>
        <Head>
          <meta
            name="viewport"
            content="width=device-width, initial-scale=1, shrink-to-fit=no"
          />
          <title>Pet Centric</title>
          
          <script async defer type="text/javascript" src={`https://maps.google.com/maps/api/js?libraries=places&sensor=false&key=${process.env.NEXT_PUBLIC_GMAPS_API_KEY}`}></script>
          {/* <script async defer src={`https://maps.googleapis.com/maps/api/js?key=${process.env.NEXT_PUBLIC_GMAPS_API_KEY}`}></script> */}
        </Head>
        <UserContext.Provider value={this.state.user}>
          <Layout>
            <Component {...pageProps} />
          </Layout>
        </UserContext.Provider>
      </React.Fragment>
    );
  }
}
