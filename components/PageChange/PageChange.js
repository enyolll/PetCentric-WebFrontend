import React from "react";

// reactstrap components
// import { Spinner } from "reactstrap";

// core components

export default function PageChange(props) {
  return (
    <div>
      <div className="fixed w-1 h-1 z-40 inset-x-1/2" style={{ right:'50%', top: '10px' }}>
        <i className="fas fa-circle-notch animate-spin text-secondary  mx-auto text-3xl md:text-white "></i>
      </div>
      {/* <div
        className="fixed z-40 w-5 h-5 top-0 right-0"
        // style={{
        //   backgroundImage: "url('/img/img-1-1000x600.jpg')",
        // }}
      ></div>
      <div className="top-0 right-0 w-full h-full fixed z-50 absolute bg-black bg-opacity-50"></div>
      <div className="my-0 mx-auto max-w-sm text-center relative z-50 top-0">
        <div className="fixed mb-4">
          <i className="fas fa-circle-notch animate-spin text-white mx-auto text-6xl"></i>
        </div>
        <h4 className="text-lg font-medium text-white">
          Loading page contents for: {props.path}
        </h4>
      </div> */}
    </div> 
  );
}
