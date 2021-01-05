import React from 'react';
import { makeStyles, Theme, createStyles } from '@material-ui/core/styles';
import Typography from '@material-ui/core/Typography';
import Grid from '@material-ui/core/Grid';
import Paper from '@material-ui/core/Paper';

import ReactPlayer from "react-player"
import Connection from './../../../images/connection.jpg';

import Button from '@material-ui/core/Button';
import Dialog from '@material-ui/core/Dialog';
import AppBar from '@material-ui/core/AppBar';
import Toolbar from '@material-ui/core/Toolbar';
import IconButton from '@material-ui/core/IconButton';
import CloseIcon from '@material-ui/icons/Close';
import Slide from '@material-ui/core/Slide';
import { TransitionProps } from '@material-ui/core/transitions';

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
        title: {
            color: theme.palette.primary.main,
            textAlign: 'center',
            fontSize: '2rem',
            fontWeight: 'lighter'
        },
        subTitle: {
            textAlign: 'center',
        },
        largeText: {
            fontSize: '1.5rem',
            color: theme.palette.text.secondary,
            fontWeight: 'lighter'
        },
        indent: {
            paddingLeft: '1.25rem'
        },
        image: {
            maxWidth: '100%',
            padding: 10

        },
        appBar: {
            position: 'relative',
        },
        titleBar: {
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

export default function Configure(): JSX.Element {
    const classes = useStyles();
    const [elevation, setElevation] = React.useState(3);

    const [open, setOpen] = React.useState(false);

    const handleClickOpen = () => {
        setOpen(true);
    };
    const handleClose = () => {
        setOpen(false);
    };
    const elevationUp = () => {
        setElevation(10)
    };
    const elevationDown = () => {
        setElevation(3)
    }

    return (
        <div className={classes.root}>
            {/* Grid Container MAIN */}
            <Grid container spacing={2}>

                {/* Grid text */}
                <Grid item md={8}>
                    <Typography gutterBottom variant="h5" component="h2" className={classes.title}>
                        CONFIGURATION guide
                    </Typography>

                    <Typography className={classes.indent} gutterBottom variant="body1" color="textSecondary">
                        <br />An email gateway (a.k.a. firewall) is a machine (physical or virtual) installed between Internet and the email server.
                        <br />Its primary role is to protect the email server by filtering incoming messages, via SMTP protocol, from Internet.
                        <br />
                        <br />Secondary, an email gateway may be used as an outgoing gateway in case you want to add some new email features which are not provided by older email servers. For instance, Exchange 2000 or 2003 has no DKIM signing and verification service - a quality improvement for message delivery.
                        <br />
                        <br /><b>Note:</b>
                        <br />
                        In order to start using this application you need to cover only the two steps of BASIC CONFIGURATION (points 1.1 and 1.2 below).
                    </Typography>

                    <Typography gutterBottom variant="h6" color="textSecondary">
                        1. Basic configuration
                    </Typography>
                    <Typography variant="subtitle1" color="textSecondary">
                        1.1 CONNECT
                    </Typography>
                    <Typography className={classes.indent} gutterBottom variant="body1" color="textSecondary">
                        Set the network connection: IP address, subnet mask, gateway and DNS.
                    </Typography>

                    <Paper style={{ width: 500 }} elevation={elevation} onMouseOver={elevationUp} onMouseLeave={elevationDown}>
                        <Button onClick={handleClickOpen}>
                            <img className={classes.image} alt="UI Update" src={Connection} />
                        </Button>
                    </Paper>
                    <Dialog fullScreen open={open} onClose={handleClose} TransitionComponent={Transition}>
                        <AppBar color="inherit" className={classes.appBar}>
                            <Toolbar>
                                <Typography variant="h6" className={classes.titleBar}>
                                    Connection
                                </Typography>
                                <IconButton edge="start" color="inherit" onClick={handleClose} aria-label="close">
                                    <CloseIcon />
                                </IconButton>
                            </Toolbar>
                        </AppBar>

                        <Button autoFocus color="inherit" onClick={handleClose}>
                            <img className={classes.image} alt="UI Update" src={Connection} />
                        </Button>
                    </Dialog>



                    <Typography variant="h6" color="textSecondary">
                        2. Install Debian
            </Typography>

                    <Typography className={classes.indent} gutterBottom variant="body1" color="textSecondary">
                        Important note: When you are asked to configure network connection please make sure you input the correct settings. You need a working Internet connection during installation.
            </Typography>

                    <Typography variant="h6" color="textSecondary">
                        3. Install Scrollout F1
            </Typography>

                    <Typography className={classes.indent} gutterBottom variant="body1" color="textSecondary">
                        Login to the Debian terminal console using your user and password. For Debian use "root" account. Again, make sure your internet connection is working properly and type the following commands:

            </Typography>

                    <Typography className={classes.indent} gutterBottom variant="body1" color="textSecondary">

                        <code>
                            apt-get install sudo -y
                <br />sudo -i
                <br />cd /tmp
                <br />sudo apt-get install ca-certificates -yq
                <br />wget http://sourceforge.net/projects/scrollout/files/update/scrolloutf1.tar/download -O scrolloutf1.tar
                <br />tar -xvf scrolloutf1.tar
                <br />chmod 755 /tmp/scrolloutf1/www/bin/*
                <br />/tmp/scrolloutf1/www/bin/install.sh
                </code>

                    </Typography>

                    <Typography className={classes.indent} gutterBottom variant="body1" color="textSecondary">
                        Press ENTER every time you are asked to answer a question. By doing this you will select the default answer.
                 </Typography>

                    <Typography className={classes.indent} gutterBottom variant="body1" color="textSecondary">
                        <br />When done, the Graphic User Interface URL address and default Admin password will be displayed.
                <br />URL: http(s)://host-ip/
                <br />User: Admin (default)
                <br />Password: 123456 (default)
                <br />To uninstall run: /var/www/bin/uninstall.sh
                </Typography>
                </Grid>


                {/* Grid image */}
                <Grid item md xs={12}>
                    <Paper className={classes.image} elevation={elevation} onMouseOver={elevationUp} onMouseLeave={elevationDown}>
                        <ReactPlayer
                            url="https://www.youtube.com/embed/Yjea3jEmDvA"
                            width='100%'
                        />
                    </Paper>
                    <Typography gutterBottom variant="caption" color="textSecondary">
                        Video tutorial
                    </Typography>


                </Grid>


            </Grid>
        </div >
    );
}