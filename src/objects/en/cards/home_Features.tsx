import React from 'react';
import { makeStyles, Theme, createStyles } from '@material-ui/core/styles';
import Typography from '@material-ui/core/Typography';
import Features from './home_Features.json';
import Grid from '@material-ui/core/Grid';
import UIupdate from './../../../images/UI update.png';

import Button from '@material-ui/core/Button';
import Dialog from '@material-ui/core/Dialog';
import Slide from '@material-ui/core/Slide';
import { TransitionProps } from '@material-ui/core/transitions';
import AppBar from '@material-ui/core/AppBar';
import Toolbar from '@material-ui/core/Toolbar';
import IconButton from '@material-ui/core/IconButton';
import CloseIcon from '@material-ui/icons/Close';
import Paper from '@material-ui/core/Paper';


const useStyles = makeStyles((theme: Theme) =>
    createStyles({
        root: {
        },
        media: {
            height: 0,
            paddingTop: '56.25%', // 16:9
        },
        expand: {
            transform: 'rotate(deg)',
            marginLeft: 'auto',
            transition: theme.transitions.create('transform', {
                duration: theme.transitions.duration.shortest,
            }),
        },
        expandOpen: {
            transform: 'rotate(0deg)',
        },
        image: {
            maxWidth: '100%',
        },
        appBar: {
            position: 'relative',
        },
        title: {
            marginLeft: theme.spacing(2),
            flex: 1,
        },
    }),
);

const Transition = React.forwardRef(function Transition(
    props: TransitionProps & { children?: React.ReactElement },
    ref: React.Ref<unknown>,
) {
    return <Slide direction="up" ref={ref} {...props} />;
});

export default function MostFeatures() {
    const classes = useStyles();
    const [open, setOpen] = React.useState(false);
    const [elevation, setElevation] = React.useState(3);

    const handleClickOpen = () => {
        setOpen(true);
    };

    const handleClose = () => {
        setOpen(false);
    };

    return (
        <div className={classes.root}>
            {/* Grid Container MAIN */}
            <Grid container spacing={2}>

                {/* Grid image */}
                <Grid item md>

                    <Paper elevation={elevation} onMouseOver={() => setElevation(10)} onMouseLeave={() => setElevation(3)}>
                        <Button onClick={handleClickOpen}>
                            <img className={classes.image} alt="UI Update" src={UIupdate} />
                        </Button>
                    </Paper>
                    <Dialog fullScreen open={open} onClose={handleClose} TransitionComponent={Transition}>
                        <AppBar color="inherit" className={classes.appBar}>
                            <Toolbar>
                                <Typography variant="h6" className={classes.title}>
                                    Dashboard
                                </Typography>
                                <IconButton edge="start" color="inherit" onClick={handleClose} aria-label="close">
                                    <CloseIcon />
                                </IconButton>
                            </Toolbar>
                        </AppBar>

                        <Button autoFocus color="inherit" onClick={handleClose}>
                            <img className={classes.image} alt="UI Update" src={UIupdate} />
                        </Button>
                    </Dialog>


                </Grid>

                {/* Grid text */}
                <Grid item md={7}>
                    <Typography variant="h5" component="h2">
                        Features
                            </Typography>
                    <Typography variant="subtitle1" color="textSecondary">
                        Most features are automated
                            </Typography>

                    <Typography variant="body2" color="textSecondary">
                        {Features.map((row, id) => (
                            <span key={id}><br />• {row.detail}</span>
                        ))}
                    </Typography>
                </Grid>

            </Grid>

        </div >

    );
}