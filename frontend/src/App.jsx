
import { useEffect, useRef, useState } from 'react';

import {
    AppBar,
    Avatar,
    Box,
    Button,
    Chip,
    CircularProgress,
    Divider,
    Paper,
    TextField,
    Toolbar,
    Typography,
    Alert
} from '@mui/material';

import RestaurantMenuRounded from '@mui/icons-material/RestaurantMenuRounded';
import HomeRounded from '@mui/icons-material/HomeRounded';
import ReceiptLongRounded from '@mui/icons-material/ReceiptLongRounded';
import SupportAgentRounded from '@mui/icons-material/SupportAgentRounded';
import PersonOutlineRounded from '@mui/icons-material/PersonOutlineRounded';
import SendRounded from '@mui/icons-material/SendRounded';
import AutoAwesomeRounded from '@mui/icons-material/AutoAwesomeRounded';
import AccessTimeRounded from '@mui/icons-material/AccessTimeRounded';
import RestaurantRounded from '@mui/icons-material/RestaurantRounded';

import {
    fetchOrders,
    createTicket,
    sendChat
} from './api';

// Demo orders
const demoOrders = [
    {
        order_number: 'FD1025',
        items: 'Chicken Biryani x 1, Coke x 1',
        amount: 349,
        status: 'Out for delivery',
        eta_minutes: 15
    },
    {
        order_number: 'FD1024',
        items: 'Burger Combo x 1',
        amount: 299,
        status: 'Delivered',
        eta_minutes: 0
    },
    {
        order_number: 'FD1023',
        items: 'Veg Pizza x 1',
        amount: 399,
        status: 'Delivered',
        eta_minutes: 0
    }
];

// Quick support suggestions
const prompts = [
    ['Track my order', 'Can you check the latest status of my order?'],
    ['Wrong or missing item', 'I received a wrong or missing item in my order.'],
    ['Payment or refund', 'I need help with a payment or refund.'],
    ['Something else', 'I need help with something else.']
];

export default function App() {

    const [orders, setOrders] = useState(demoOrders);
    const [selected, setSelected] = useState(demoOrders[0]);

    const [ticket, setTicket] = useState(null);

    const [messages, setMessages] = useState([
        {
            role: 'assistant',
            content: "Hi Divya! 👋 Welcome to FoodEase. I'm here to help with your food orders. What can I do for you today?"
        }
    ]);

    const [input, setInput] = useState('');

    const [loading, setLoading] = useState(false);
    const [loadingOrders, setLoadingOrders] = useState(true);

    const [error, setError] = useState('');

    const bottom = useRef(null);

    // Fetch orders when component loads
    useEffect(() => {

        let isMounted = true;

        const loadOrders = async () => {

            try {

                const data = await fetchOrders();

                if (isMounted && Array.isArray(data) && data.length > 0) {
                    setOrders(data);
                    setSelected(data[0]);
                }

            } catch (error) {

                console.error('Error fetching orders:', error);

                if (isMounted) {
                    setError(
                        'Showing sample orders because the backend is not reachable.'
                    );
                }

            } finally {

                if (isMounted) {
                    setLoadingOrders(false);
                }

            }
        };

        loadOrders();

        return () => {
            isMounted = false;
        };

    }, []);

    // Automatically scroll to the latest message
    useEffect(() => {

        if (bottom.current) {
            bottom.current.scrollIntoView({
                behavior: 'smooth',
                block: 'end'
            });
        }

    }, [messages, loading]);

    // Send customer message to AI agent
    async function send(text) {

        const msg = text.trim();

        if (!msg || loading || !selected) {
            return;
        }

        setMessages(previous => [
            ...previous,
            {
                role: 'user',
                content: msg
            }
        ]);

        setInput('');
        setLoading(true);

        try {

            let activeTicket = ticket;

            // Create a ticket for the first message
            if (!activeTicket) {

                const created = await createTicket({
                    customer_id: 1,
                    order_number: selected.order_number,
                    subject: 'Customer support request',
                    message: msg
                });

                activeTicket = created.ticket_number;

                setTicket(activeTicket);
            }

            // Send message to backend AI agent
            const response = await sendChat(activeTicket, msg);

            setMessages(previous => [
                ...previous,
                {
                    role: 'assistant',
                    content: response.reply
                }
            ]);

        } catch (error) {

            console.error('Chat error:', error);

            const detail = error?.response?.data?.detail;

            setMessages(previous => [
                ...previous,
                {
                    role: 'assistant',
                    content: detail
                        ? `I couldn't complete that request: ${detail}`
                        : 'I’m having trouble connecting right now. Please make sure the FoodEase backend is running and try again.'
                }
            ]);

        } finally {

            setLoading(false);

        }
    }

    // Select customer order
    function selectOrder(order) {

        setSelected(order);
        setTicket(null);

        setMessages([
            {
                role: 'assistant',
                content: `You're chatting about order ${order.order_number}. How can I help you with it?`
            }
        ]);
    }

    return (

        <Box className="app">

            {/* Header */}

            <AppBar position="static" elevation={0} className="topbar">

                <Toolbar className="toolbar">

                    <Box className="brandIcon">
                        <RestaurantMenuRounded />
                    </Box>

                    <Typography className="brand">
                        FoodEase
                    </Typography>

                    <Box sx={{ flex: 1 }} />

                    <Avatar className="profile">
                        D
                    </Avatar>

                </Toolbar>

            </AppBar>

            <Box className="layout">

                {/* Sidebar */}

                <Box component="aside" className="sidebar">

                    <Typography className="menuLabel">
                        MENU
                    </Typography>

                    <Box className="nav">
                        <HomeRounded />
                        Home
                    </Box>

                    <Box className="nav">
                        <ReceiptLongRounded />
                        My Orders
                    </Box>

                    <Box className="nav active">
                        <SupportAgentRounded />
                        Help & Support
                    </Box>

                    <Box className="nav">
                        <PersonOutlineRounded />
                        Profile
                    </Box>

                    <Paper className="supportCard" elevation={0}>

                        <AutoAwesomeRounded />

                        <b>We're here to help</b>

                        <Typography variant="body2" color="text.secondary">
                            Chat with us whenever you need a hand.
                        </Typography>

                    </Paper>

                </Box>

                {/* Main content */}

                <Box component="main" className="main">

                    <Box className="heading">

                        <Box>

                            <Typography className="title">
                                Help & Support
                            </Typography>

                            <Typography color="text.secondary">
                                How can we make your FoodEase experience better?
                            </Typography>

                        </Box>

                        <Chip
                            color="success"
                            variant="outlined"
                            label="Support is online"
                        />

                    </Box>

                    {error && (
                        <Alert severity="info" sx={{ mb: 2 }}>
                            {error}
                        </Alert>
                    )}

                    <Box className="columns">

                        {/* Orders section */}

                        <Paper className="orders" elevation={0}>

                            <Box className="panelTitle">

                                <Box>

                                    <Typography fontWeight={800}>
                                        Your orders
                                    </Typography>

                                    <Typography variant="body2" color="text.secondary">
                                        Select an order to get help
                                    </Typography>

                                </Box>

                                <Chip
                                    size="small"
                                    label={`${orders.length} orders`}
                                />

                            </Box>

                            <Divider sx={{ my: 2 }} />

                            {loadingOrders ? (

                                <Box sx={{
                                    display: 'grid',
                                    placeItems: 'center',
                                    minHeight: 180
                                }}>
                                    <CircularProgress size={24} />
                                </Box>

                            ) : (

                                orders.map(order => (

                                    <Paper
                                        key={order.order_number}
                                        elevation={0}
                                        onClick={() => selectOrder(order)}
                                        className={`order ${
                                            selected?.order_number === order.order_number
                                                ? 'chosen'
                                                : ''
                                        }`}
                                    >

                                        <Box className="foodIcon">
                                            <RestaurantRounded />
                                        </Box>

                                        <Box sx={{ flex: 1, minWidth: 0 }}>

                                            <Typography fontWeight={800}>
                                                Order #{order.order_number}
                                            </Typography>

                                            <Typography
                                                variant="body2"
                                                color="text.secondary"
                                                noWrap
                                            >
                                                {order.items}
                                            </Typography>

                                            <Box className="orderMeta">

                                                <b>₹{order.amount}</b>

                                                <Chip
                                                    size="small"
                                                    label={order.status}
                                                    className="status"
                                                />

                                            </Box>

                                        </Box>

                                    </Paper>

                                ))

                            )}

                            <Box className="orderHint">

                                <AccessTimeRounded />

                                <Typography variant="caption" color="text.secondary">
                                    Choose the order you need help with.
                                </Typography>

                            </Box>

                        </Paper>

                        {/* AI Chat section */}

                        <Paper className="chat" elevation={0}>

                            <Box className="chatHead">

                                <Avatar className="botAvatar">
                                    <SupportAgentRounded />
                                </Avatar>

                                <Box sx={{ flex: 1 }}>

                                    <Typography fontWeight={800}>
                                        FoodEase Assistant
                                    </Typography>

                                    <Typography variant="caption" color="text.secondary">
                                        ● Online · Ready to help
                                    </Typography>

                                </Box>

                                <Chip
                                    size="small"
                                    label={`Order #${selected?.order_number || '—'}`}
                                    className="orderChip"
                                />

                            </Box>

                            {/* Conversation */}

                            <Box className="chatBody">

                                <Box className="intro">

                                    <AutoAwesomeRounded />

                                    <Typography variant="caption">
                                        Your personal FoodEase support
                                    </Typography>

                                </Box>

                                {messages.map((message, index) => (

                                    <Box
                                        key={index}
                                        className={`messageLine ${
                                            message.role === 'user' ? 'right' : ''
                                        }`}
                                    >

                                        {message.role === 'assistant' && (

                                            <Avatar className="miniBot">
                                                <SupportAgentRounded />
                                            </Avatar>

                                        )}

                                        <Box
                                            className={`bubble ${
                                                message.role === 'user'
                                                    ? 'userBubble'
                                                    : 'botBubble'
                                            }`}
                                        >

                                            <Typography variant="body2">
                                                {message.content}
                                            </Typography>

                                        </Box>

                                        {message.role === 'user' && (

                                            <Avatar className="miniUser">
                                                D
                                            </Avatar>

                                        )}

                                    </Box>

                                ))}

                                {loading && (

                                    <Box className="messageLine">

                                        <Avatar className="miniBot">
                                            <SupportAgentRounded />
                                        </Avatar>

                                        <Box className="typing">

                                            <CircularProgress size={15} />

                                            <Typography variant="caption">
                                                FoodEase is checking that for you...
                                            </Typography>

                                        </Box>

                                    </Box>

                                )}

                                <div ref={bottom} />

                            </Box>

                            {/* Quick suggestions */}

                            <Box className="quick">

                                {prompts.map(([label, message]) => (

                                    <Button
                                        key={label}
                                        size="small"
                                        variant="outlined"
                                        disabled={loading}
                                        onClick={() => send(message)}
                                    >
                                        {label}
                                    </Button>

                                ))}

                            </Box>

                            {/* Message input */}

                            <Box className="composer">

                                <TextField
                                    fullWidth
                                    multiline
                                    maxRows={3}
                                    placeholder="Message FoodEase Support..."
                                    value={input}
                                    onChange={event => setInput(event.target.value)}
                                    onKeyDown={event => {

                                        if (
                                            event.key === 'Enter' &&
                                            !event.shiftKey
                                        ) {
                                            event.preventDefault();
                                            send(input);
                                        }

                                    }}
                                    disabled={loading}
                                />

                                <Button
                                    variant="contained"
                                    className="send"
                                    disabled={!input.trim() || loading}
                                    onClick={() => send(input)}
                                >

                                    {loading
                                        ? <CircularProgress size={19} color="inherit" />
                                        : <SendRounded />
                                    }

                                </Button>

                            </Box>

                            <Typography className="privacy">
                                FoodEase Support · Your conversation is private
                            </Typography>

                        </Paper>

                    </Box>

                </Box>

            </Box>

        </Box>

    );
}
