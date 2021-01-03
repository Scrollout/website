import { makeStyles, Theme, createStyles } from '@material-ui/core/styles';
import Typography from '@material-ui/core/Typography';
import Features from './home_Features.json';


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
    }),
);

export default function MostFeatures() {
    const classes = useStyles();

    return (
        <div className={classes.root}>


            <Typography variant="h5" component="h2">
                Features
                    </Typography>

            <Typography variant="body1" color="textSecondary">
                Most features are automated
            </Typography>

            <Typography variant="body2" color="textSecondary">
                {Features.map((row, id) => (
                    <span key={id}><br />• {row.detail}</span>
                ))}
            </Typography>

        </div>
    );
}