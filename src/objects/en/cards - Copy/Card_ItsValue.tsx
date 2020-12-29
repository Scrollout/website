import React from 'react';
import { makeStyles, Theme, createStyles } from '@material-ui/core/styles';
import clsx from 'clsx';
import Card from '@material-ui/core/Card';
import CardContent from '@material-ui/core/CardContent';
import Collapse from '@material-ui/core/Collapse';
import Typography from '@material-ui/core/Typography';
import CardActionArea from '@material-ui/core/CardActionArea';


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

export default function ItsValue() {
    const classes = useStyles();
    const [expanded, setExpanded] = React.useState(false);

    const handleExpandClick = () => {
        setExpanded(!expanded);
    };

    return (
        <Card className={classes.root}>
            <CardActionArea
                className={clsx(classes.expand, {
                    [classes.expandOpen]: expanded,
                })}
                onClick={handleExpandClick}
                aria-expanded={expanded}
                aria-label="show more">
                <CardContent>

                    <Typography variant="h5" component="h2">
                        Its value is simplicity
                    </Typography>

                    <Typography variant="body1" color="textSecondary">
                        Built to meet common practical requirements, makes it ready within 30 minutes
                    </Typography>

                </CardContent>

                <Collapse in={expanded} timeout="auto" unmountOnExit>
                    <CardContent>
                        <Typography paragraph variant="body2">
                            <ul>
                                <li>Designed for Linux & Windows administrators without advanced email security experience. Its goal is to be as simple as possible.
                                </li>
                                <li>An easy to use, already adjusted email gateway (firewall) offering free anti-spam, anti-virus protection in order to secure all existing email servers, such as Microsoft Exchange, Lotus Domino, Postfix, Exim, Qmail and more.
                            </li>
                                <li>Basic deployment in no time: In order to start using this application you need to cover only two steps, described in basic configuration.
                            </li>
                                <li>Built-in multilayer security levels make adjustment effort equal to a car radio.
                            </li>
                                <li>An independent and affordable email security solution with no migration requirements and no cost for implementation and post-maintenance.
                            </li>
                                <li>No limits: protect unlimited domain names and email servers under one roof.
                            </li>
                                <li>Combines simplicity with effective protection using powerful (mature, flexible and scalable) open source tools with additional set of rules & filters.
                            </li>
                                <li>Helps saving time and money in 90+ Countries with 2,000+ currently active installations protecting tens of thousands of domains in: United States • Germany • United Kingdom • Netherlands • Canada • Russia • Italy • Switzerland • France • Sweden • Indonesia • New Zealand • Poland • Denmark • Israel • Belgium • Bulgaria • Austria • Brazil • Turkey • India • Slovakia • Korea • Slovenia • Serbia • Hungary • Taiwan • China • Greece • Ireland • Argentina • Norway • Australia • Chile • Hong Kong • Spain • Philippines • Saudi Arabia • Latvia • Pakistan • Qatar • United Arab Emirates • Malaysia  • and others.
                            </li>
                            </ul>
                        </Typography>

                    </CardContent>
                </Collapse>
            </CardActionArea>

        </Card>
    );
}