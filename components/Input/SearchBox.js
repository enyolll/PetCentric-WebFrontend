import React from 'react';
// import ReactDOM from 'react-dom';
import PropTypes from 'prop-types';
// import Input from './Input';

export default class SearchBox extends React.Component {
  static propTypes = {
    placeholder: PropTypes.string,
    onPlacesChanged: PropTypes.func
  }

  constructor(props) {
    super(props);
    this.inputRef = React.createRef();
  }
  onPlacesChanged = () => {
    if (this.props.onPlacesChanged) {
      this.props.onPlacesChanged(this.searchBox.getPlaces());
    }
  }
  componentDidMount() {
    // var input = ReactDOM.findDOMNode(this.refs.input);
    this.searchBox = new window.google.maps.places.SearchBox(this.inputRef.current);
    this.searchBox.addListener('places_changed', this.onPlacesChanged);
  }
  componentWillUnmount() {
    // this.searchBox.removeListener('places_changed', this.onPlacesChanged);
    window.google.maps.event.removeListener(this.searchBoxListener);
  }

  render() {
    return <input 
      className="w-full rounded-md shadow-sm text-sm text-black border-grayish-light focus:border-secondary focus:ring focus:ring-secondary focus:ring-opacity-50 disabled:bg-gray-200"
      ref={this.inputRef} 
      type="text"
      {...this.props} 

      />;
  }
  
}