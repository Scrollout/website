import React from 'react';
import { makeStyles, Theme, createStyles } from '@material-ui/core/styles';
import Paper from '@material-ui/core/Paper';
import ReactPlayer from "react-player"

const useStyles = makeStyles((theme: Theme) =>
    createStyles({
        root: {
        },
        image: {
            maxWidth: '100%',
            padding: 10
        },
    }),
);



export default function ConfigureVideo() {
    const classes = useStyles();
    const [elevation, setElevation] = React.useState(3);
    const elevationUp = () => {
        setElevation(10)
    };
    const elevationDown = () => {
        setElevation(3)
    };
    return (
        <div className={classes.root}>

            <Paper className={classes.image} elevation={elevation} onMouseOver={elevationUp} onMouseLeave={elevationDown}>
                <ReactPlayer
                    url="https://www.youtube.com/embed/Yjea3jEmDvA"
                    width='100%'
                />
            </Paper>
        </div >
    )
}
