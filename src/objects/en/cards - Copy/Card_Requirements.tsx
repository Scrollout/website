import React from 'react';
import { makeStyles, fade, Theme, createStyles, withStyles } from '@material-ui/core/styles';
import clsx from 'clsx';
import Card from '@material-ui/core/Card';
import CardContent from '@material-ui/core/CardContent';
import Collapse from '@material-ui/core/Collapse';
import Typography from '@material-ui/core/Typography';
import CardActionArea from '@material-ui/core/CardActionArea';

import Table from '@material-ui/core/Table';
import TableBody from '@material-ui/core/TableBody';
import TableCell from '@material-ui/core/TableCell';
import TableContainer from '@material-ui/core/TableContainer';
import TableHead from '@material-ui/core/TableHead';
import TableRow from '@material-ui/core/TableRow';
import Paper from '@material-ui/core/Paper';



const StyledTableCell = withStyles((theme: Theme) =>
    createStyles({
        root: {
            borderBottom: "none"
        },
        head: {
            backgroundColor: fade(theme.palette.primary.main, 0.75),
            color: theme.palette.common.white,
        },

    }),
)(TableCell);

const StyledTableRow = withStyles((theme: Theme) =>
    createStyles({
        root: {
            '&:nth-of-type(even)': {
                backgroundColor: theme.palette.background.default,
            },
        },
    }),
)(TableRow);

function createData(name: string, min: string, max: string) {
    return { name, min, max };
}

const rows = [
    createData('Memory', '1 GB of RAM', '2 GB of RAM'),
    createData('Storage', '15 GB storage', '30 GB storage'),
    createData('CPU', '1 Processor x64-based', '2 x Cores Processor x64-based'),
    createData('Network', '	1 network adapter with 1 IPv4 address', '1 network adapter with 1 IPv4 address'),
    createData('Internet connection', 'Yes / mandatory during installation', 'Yes / mandatory during installation'),
    createData('Platforms', 'VMware, VirtualBox, Hyper-V, KVM or bare-metal', 'VMware, VirtualBox, Hyper-V, KVM or bare-metal'),
];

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
        table: {
            minWidth: 'auto',
        },
    }),
);



export default function Requirements() {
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
                        Requirements
                    </Typography>

                    <Typography variant="body1" color="textSecondary">
                        Minimum system requirements
                    </Typography>

                </CardContent>

                <Collapse in={expanded} timeout="auto" unmountOnExit>
                    <CardContent>
                        <TableContainer component={Paper}>
                            <Table className={classes.table} aria-label="customized table">
                                <TableHead>
                                    <TableRow>
                                        <StyledTableCell>Resources</StyledTableCell>
                                        <StyledTableCell align="right">Up to 5,000 messages/day</StyledTableCell>
                                        <StyledTableCell align="right">Up to 15,000 messages/day</StyledTableCell>
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {rows.map((row) => (
                                        <StyledTableRow key={row.name}>
                                            <StyledTableCell component="th" scope="row">{row.name}</StyledTableCell>
                                            <StyledTableCell align="right">{row.min}</StyledTableCell>
                                            <StyledTableCell align="right">{row.max}</StyledTableCell>
                                        </StyledTableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </TableContainer>

                    </CardContent>
                </Collapse>
            </CardActionArea>

        </Card>
    );
}