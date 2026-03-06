import { createContext, useEffect, useRef, useState } from "react";
// import { songsData } from "../assets/assets";
import axios from 'axios'

export const PlayerContext = createContext();

const PlayerContextProvider = (props) => {

    const audioRef = useRef();
    const seekBg = useRef();
    const seekBar = useRef();
    const url = 'http://localhost:4000'

    const [songsData, setSongsData] = useState([]);
    const [albumsData,setAlbumData] = useState([]);
    const [track, setTrack] = useState(songsData[0]);
    const [playStatus, setPlayStatus] = useState(false);
    const [time, setTime] = useState({
        currentTime: {
            second: 0,
            minute: 0
        },
        totalTime: {
            second: 0,
            minute: 0
        }
    })


    const play = () => {
        audioRef.current.play();
        setPlayStatus(true)
    }

    const pause = () => {
        audioRef.current.pause();
        setPlayStatus(false);
    }

    const playWithId = async (id) => {
        const song = songsData.find((item) => id === item._id);
        if (song) {
            setTrack(song);
        }
        await audioRef.current.play();
        setPlayStatus(true);
    }

    const previous = async () => {
        const index = songsData.findIndex((item) => track._id === item._id);
        if (index > 0) {
            setTrack(songsData[index - 1]);
            await audioRef.current.play();
            setPlayStatus(true);
        }
    }

    const next = async () => {
        const index = songsData.findIndex((item) => track._id === item._id);
        if (index < songsData.length - 1) {
            setTrack(songsData[index + 1]);
            await audioRef.current.play();
            setPlayStatus(true);
        }
    }

    const seekSong = async (e) => {
        audioRef.current.currentTime = ((e.nativeEvent.offsetX / seekBg.current.offsetWidth) * audioRef.current.duration)
    }

    const getSongsData = async () => {
        const response = await axios.get(`${url}/api/song/list`);
        setSongsData(response.data.songs);
        console.log(response.data.songs);
        setTrack(response.data.songs[0])
    }

    const getAlbumsData = async () => {
        const response = await axios.get(`${url}/api/album/list`);
        setAlbumData(response.data.albums);
        console.log(response.data.albums);
    }

    useEffect(() => {
        setTimeout(() => {

            audioRef.current.ontimeupdate = () => {
                const duration = audioRef.current.duration;
                const currentTime = audioRef.current.currentTime;
                if (duration && !isNaN(duration)) {
                    seekBar.current.style.width = (Math.floor(currentTime / duration * 100)) + "%";
                }
                setTime({
                    currentTime: {
                        second: Math.floor(currentTime % 60),
                        minute: Math.floor(currentTime / 60)
                    },
                    totalTime: {
                        second: Math.floor((duration || 0) % 60),
                        minute: Math.floor((duration || 0) / 60)
                    }
                })
            }

        }, 1000);
    }, [audioRef])

    useEffect(() => { 

        getSongsData()
        getAlbumsData()

     }, [])

    const contextValue = {
        audioRef,
        seekBar,
        seekBg,
        track, setTrack,
        playStatus, setPlayStatus,
        time, setTime,
        play, pause,
        playWithId,
        previous, next,
        seekSong,
        songsData,albumsData
    }

    return (
        <PlayerContext.Provider value={contextValue}>
            {props.children}
        </PlayerContext.Provider>
    )

}

export default PlayerContextProvider;