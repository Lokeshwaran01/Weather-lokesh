import React, { useState, useEffect } from 'react';
import './Weather.css';

const Weather = () => {
    const [city, setCity] = useState("New Delhi")
    const [data, setData] = useState(null)
    const [currentTime, setCurrentTime] = useState(new Date())
    const API_key = "11b78becc3a4d8ae64a6d7cc830e7914"

    useEffect(() => {
        fetchWeather(city)
    }, [])

    useEffect(() => {
        const timer = setInterval(() => setCurrentTime(new Date()), 1000)
        return () => clearInterval(timer)
    }, [])

    const fetchWeather = async (cityName) => {
        try {
            const res = await fetch(`https://api.openweathermap.org/data/2.5/forecast?q=${cityName}&units=metric&appid=${API_key}`)
            const result = await res.json()
            setData(result)
        } catch (error) {
            console.log("Error fetching weather:", error)
        }
    }

    const handleSearch = () => {
        if (city.trim()) {
            fetchWeather(city)
        }
    }

    const handleKeyPress = (e) => {
        if (e.key === 'Enter') {
            handleSearch()
        }
    }

    const getWeatherIcon = (condition) => {
        // Sun emoji for clear, cloud for cloudy, etc.
        if (condition.includes('clear') || condition.includes('sunny')) return '☀️'
        if (condition.includes('cloud')) return '☁️'
        if (condition.includes('rain')) return '🌧️'
        if (condition.includes('snow')) return '❄️'
        return '☀️'
    }

    const formatTime = (date) => {
        return date.toLocaleTimeString('en-US', { 
            hour: '2-digit', 
            minute: '2-digit', 
            second: '2-digit' 
        })
    }

    const formatDate = (dateStr) => {
        const date = new Date(dateStr)
        const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
        return days[date.getDay()] + ',' + date.toLocaleDateString()
    }

    if (!data || !data.list) {
        return (
            <div className="weather-container">
                <div className="search-box">
                    <input 
                        type="text" 
                        placeholder="Enter your City..." 
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        onKeyPress={handleKeyPress}
                    />
                    <button onClick={handleSearch}>Search</button>
                </div>
                <p className="loading">Loading weather data...</p>
            </div>
        )
    }

    // Get today's forecast (first entry)
    const todayData = data.list[0]
    const currentTemp = Math.round(todayData.main.temp)
    const weatherCondition = todayData.weather[0].main

    // Get next 7 days (one entry per day)
    const forecast = []
    const seenDates = new Set()
    for (let i = 0; i < data.list.length; i++) {
        const date = data.list[i].dt_txt.split(' ')[0]
        if (!seenDates.has(date) && forecast.length < 7) {
            forecast.push(data.list[i])
            seenDates.add(date)
        }
    }

    // Hourly data (first 12 hours)
    const hourlyData = data.list.slice(0, 12)

    return (
        <div className="weather-container">
            {/* Top Bar: Search on Left, Name and Time on Right */}
            <div className="top-bar">
                {/* Search Box - Left Side */}
                <div className="search-box">
                    <input 
                        type="text" 
                        placeholder="Enter your City..." 
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        onKeyPress={handleKeyPress}
                    />
                    <button onClick={handleSearch}>Search</button>
                </div>

                {/* Name and Time - Right Side */}
                <div className="header-right">
                    <h1 className="user-name">Hello Lokesh</h1>
                    <p className="current-time">{formatTime(currentTime)}</p>
                </div>
            </div>

            {/* Day-to-Day Report Section */}
            <div className="day-report-section">
                <h3>Day - Day Report</h3>
                <div className="day-report-cards">
                    {forecast.map((day, index) => (
                        <div key={index} className="day-report-card">
                            <p className="day-number">Day {String(index + 1).padStart(2, '0')}</p>
                            <p className="day-icon">{getWeatherIcon(day.weather[0].main)}</p>
                            <p className="day-temp">{Math.round(day.main.temp)}°C</p>
                            <p className="day-condition">{day.weather[0].main}</p>
                        </div>
                    ))}
                </div>
            </div>

            {/* Hourly Report Section */}
            <div className="hourly-section">
                <h3>Hourly Report</h3>
                <div className="hourly-grid">
                    {hourlyData.map((hour, index) => (
                        <div key={index} className="hourly-card">
                            <p className="hour-time">{new Date(hour.dt_txt).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}</p>
                            <p className="hour-temp">{Math.round(hour.main.temp)}°C</p>
                            <p className="hour-condition">{hour.weather[0].main}</p>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default Weather;