import { makeStyles, Theme, createStyles } from '@material-ui/core/styles';
import Typography from '@material-ui/core/Typography';
import Grid from '@material-ui/core/Grid';
import LoadVideo from './../../../images/LoadVideos';
import LoadImage from './../../../images/LoadImages';
import Connection from './../../../images/connection.jpg';

const useStyles = makeStyles((theme: Theme) =>
    createStyles({
        root: {
        },
        title: {
            color: theme.palette.primary.main,
            textAlign: 'center',
            fontSize: '2rem',
            fontWeight: 'lighter'
        },
        indent: {
            paddingLeft: '1.25rem'
        },
        image: {
            maxWidth: '100%',
            padding: 10

        },
    }),
);



export default function Configure(): JSX.Element {
    const classes = useStyles();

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
                    <Grid item md={6} xs={12}>
                        <LoadImage
                            ImageName={Connection}
                            ImageTitle="Connection"
                            caption="Connection panel"
                        />
                    </Grid>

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


                {/* Grid Video */}
                <Grid item md xs={12}>
                    <LoadVideo
                        url="https://youtu.be/Yjea3jEmDvA"
                        caption="Video tutorial for configuration"
                    />



                </Grid>


            </Grid>
        </div >
    );
}