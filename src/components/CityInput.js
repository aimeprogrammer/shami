import React from 'react';
import './CityInput.css';

export default class CityInput extends React.Component {
  state = {
    value: ''
  };

  onKeyDown = async e => {
    const eventKey = e.which ? e.which : e.keyCode;
    if (eventKey !== 13) return;

    const city = e.target.value;
    if (!/^[a-zA-ZäöüÄÖÜß ]+$/.test(city)) {
      this.props.onLocalError?.('Please enter a valid city name...');
      return;
    }

    if (this.props.loading) return;

    // clear any current error in parent
    this.props.onLocalError?.(undefined);

    const ok = await this.props.makeApiCall(city);
    if (ok) this.setState({ value: '' });
  };

  render() {
    const style = {
      top: this.props.city ? '10px' : '100px',
      width: '600px',
      display: 'inline-block',
      padding: '10px 0px 10px 30px',
      lineHeight: '120%',
      position: 'relative',
      borderRadius: '20px',
      outline: 'none',
      fontSize: '20px',
      transition: 'all 0.5s ease-out'
    };

    return (
      <input
        id='city-input'
        className='city-input'
        style={style}
        type='text'
        placeholder='Enter a City...'
        value={this.state.value}
        disabled={this.props.loading}
        onChange={e => this.setState({ value: e.target.value })}
        onKeyDown={this.onKeyDown}
      />
    );
  }
}

