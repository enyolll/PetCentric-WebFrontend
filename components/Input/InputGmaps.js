import { useState } from "react";
import { Gmaps, Marker } from "react-gmaps";
import SearchBox from "./SearchBox";


const initialCoords = {
  lat : -6.129599010312737,
  lng: 106.892645723125
}

const params = {v: '3', key: process.env.NEXT_PUBLIC_GMAPS_API_KEY};

export default function InputGmaps({
    label,
    name,
    coords = initialCoords,
    // setCoords,
    onPlacesChanged,
    handleDragMarker,
    placeholder,
    ...props
}) {
    // const [coords, setCoords] = useState({
    //   lat: defaultCoords.lat,
    //   lng: defaultCoords.lng,
    // });
    // console.log('coords', coords)
    return (
      // <div className="mb-4">
      //   <label htmlFor={name} className="block text-sm font-medium text-gray-700">
      //     {label}
      //   </label>
      //   <div className="mt-1">
      //     <input
      //       type={props.type || "text"}
      //       name={name}
      //       defaultValue={defaultValue}
      //       id={name}
      //       className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-md"
      //       placeholder={placeholder}
      //       {...props}
      //     />
      //   </div>
      // </div>
      <div className="mb-4">
          <label htmlFor="lokasi" className="block text-sm font-medium text-gray-700">
          {label}
          </label>
          <div className="mt-1">
              {/* <input
                  type="text"
                  id="lokasi"
                  name="lokasi"
                  onChange={handleChangeField}
                  placeholder="Isi alamat lokasi wisata"
                  className="block w-full border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
              />
              <hr className="my-2 bg-gray-200"/> */}
              <div style={{ height: '50vh', width:'100%' }}>
                  <SearchBox
                      placeholder="Search location"
                      onPlacesChanged={onPlacesChanged}
                      // onChange={handleChangeField}
                  />
                  {/* <GoogleMapReact
                      yesIWantToUseGoogleMapApiInternals
                      bootstrapURLKeys={{ v: 3, key: process.env.NEXT_PUBLIC_GMAPS_API_KEY }}
                      defaultCenter={coords}
                      defaultZoom={11}
                  >
                      <div
                          lat={coords.lat}
                          lng={coords.lng}
                      >Hello</div>
                  </GoogleMapReact> */}
                  <Gmaps
                      className="mt-3"
                      // style={{ zIndex:'1' }}
                      width={'100%'}
                      height={'90%'}
                      lat={coords.lat}
                      lng={coords.lng}
                      zoom={12}
                      loadingMessage={'Be happy'}
                      params={params}
                      onMapCreated={map => map.setOptions({disabledDefaultUI: true})}       
                  >
                      <Marker
                          lat={coords.lat}
                          lng={coords.lng}
                          draggable={true}
                          onDragEnd={handleDragMarker} 
                      />
                  </Gmaps>
              </div>
          
          </div>
      </div>
    )
  }