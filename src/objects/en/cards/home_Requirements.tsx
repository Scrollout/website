import React from 'react';
import { makeStyles, fade, Theme, createStyles, withStyles } from '@material-ui/core/styles';
import Typography from '@material-ui/core/Typography';
import Table from '@material-ui/core/Table';
import TableBody from '@material-ui/core/TableBody';
import TableCell from '@material-ui/core/TableCell';
import TableContainer from '@material-ui/core/TableContainer';
import TableHead from '@material-ui/core/TableHead';
import TableRow from '@material-ui/core/TableRow';
import Link from '@material-ui/core/Link';


const StyledTableCell = withStyles((theme: Theme) =>
    createStyles({
        root: {
            borderBottom: "none",
            color: theme.palette.text.secondary,
        },
        head: {
            color: theme.palette.text.primary,
            backgroundColor: fade(theme.palette.background.default, 0.5),
        },

    }),
)(TableCell);

const StyledTableRow = withStyles((theme: Theme) =>
    createStyles({
        root: {
            '&:nth-of-type(even)': {
                backgroundColor: fade(theme.palette.background.default, 0.5),
            },
        },
    }),
)(TableRow);

function createData(name: string, min: string, max: string) {
    return { name, min, max };
}

const rows = [
    createData('Memory', '1 GB', '2 GB'),
    createData('Storage', '15 GB', '30 GB'),
    createData('CPU', '1 x Core', '2 x Cores'),
    createData('Network', '	1 network adapter with 1 IPv4 address', '='),
    createData('Internet connection', 'mandatory during installation', '='),
    createData('Platforms', 'Hyper-V, VMware, VirtualBox, KVM, XEN or bare-metal', '='),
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

    return (
        <div className={classes.root}>

            <Typography variant="h5" component="h2">
                System requirements
            </Typography>

            <Typography variant="body2" color="textSecondary">
                Note: OpenVZ not supported
            </Typography>

            <TableContainer>
                <Table className={classes.table} aria-label="customized table">
                    <TableHead>
                        <TableRow>
                            <StyledTableCell>Resources</StyledTableCell>
                            <StyledTableCell align="right">Up to 5K msgs./day</StyledTableCell>
                            <StyledTableCell align="right">Up to 15K msgs./day</StyledTableCell>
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

            <Typography variant="h5" component="h2">
                <br />
                Available as 64bit only
            </Typography>

            <Typography gutterBottom variant="body2" color="textSecondary">
                <br />• <Link href="https://sourceforge.net/projects/scrollout/files/latest/download" target="_blank">ISO image</Link> (Internet connection required during installation)
                <br />• Install from scratch (Internet connection required during installation).
            </Typography>

            <Typography variant="h5" component="h2">
                <br />
                Ports
            </Typography>

            <Typography variant="body2" color="textSecondary">
                <br />• UDP ports: 53 123 4500 6277 24441
                <br />• TCP ports: 25 80 443 2703
            </Typography>

        </div>

    );
}