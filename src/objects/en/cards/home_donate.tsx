import { makeStyles, createStyles, Theme } from '@material-ui/core/styles';
import Grid from '@material-ui/core/Grid';
import Typography from '@material-ui/core/Typography';
import Link from '@material-ui/core/Link';

const useStyles = makeStyles((theme: Theme) =>
  createStyles({
    root: {
      flexGrow: 1,
    },
    paper: {
      padding: theme.spacing(2),
      margin: 'auto',
      maxWidth: 500,
    },
    image: {
      width: '75%',
    },
    img: {
      margin: 'auto',
      display: 'block',
      maxWidth: '100%',
      maxHeight: '100%',
    }
  }),
);

export default function Donate() {
  const classes = useStyles();

  return (
    <div className={classes.root}>

      {/* Grid Container MAIN */}
      <Grid container spacing={0}>

        {/* Grid IMAGE */}
        <Grid item xs={12}>
          <Typography gutterBottom variant="h5" component="h2">
            Contribute to the project
            </Typography>
        </Grid>

        {/* Grid Container MIDDLE TEXT */}
        <Grid item xs={12} sm container>

          {/* Grid Container TEXT */}
          <Grid item xs container direction="column" spacing={2}>
            {/* Grid Donate */}
            <Grid item>
              <Typography variant="subtitle1">
                • DONATE to keep this project free
              </Typography>
              <Typography variant="body2" >
                PayPal: <Link href="https://www.paypal.com/cgi-bin/webscr?cmd=_s-xclick&hosted_button_id=TSGC9M53JPVCQ" target="_blank">USD</Link> or <Link href="https://www.paypal.com/cgi-bin/webscr?cmd=_s-xclick&hosted_button_id=H392JXKWPSNGY" target="_blank">EUR</Link>
              </Typography>
            </Grid>

            {/* Grid Container Review */}
            <Grid item>
              <Typography variant="subtitle1">
                • Are you using Scrollout F1?
                </Typography>
              <Typography variant="body2" >
                Please provide a <Link href="http://sourceforge.net/projects/scrollout/reviews/" target="_blank">review here.</Link>
              </Typography>
            </Grid>

          </Grid>



        </Grid>
      </Grid>

    </div >
  );
}    
