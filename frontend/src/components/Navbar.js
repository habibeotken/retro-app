import React, { useState } from 'react';
import {
  AppBar,
  Toolbar,
  Typography,
  IconButton,
  Menu,
  MenuItem,
  Box,
  Button,
  useTheme,
  useMediaQuery
} from '@mui/material';
import {
  Menu as MenuIcon,
  Home,
  Public,
  RotateLeft,
  DateRange,
  Psychology
} from '@mui/icons-material';
import { Link, useLocation } from 'react-router-dom';

const Navbar = () => {
  const [anchorEl, setAnchorEl] = useState(null);
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const location = useLocation();

  const handleMenuOpen = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const menuItems = [
    { label: 'Ana Sayfa', path: '/', icon: <Home /> },
    { label: 'Gezegenler', path: '/planets', icon: <Public /> },
    { label: 'Retrograde', path: '/retro', icon: <RotateLeft /> },
    { label: 'Takvim', path: '/calendar', icon: <DateRange /> },
    { label: 'Fal & Yorum', path: '/fortune', icon: <Psychology /> },
  ];

  const isActive = (path) => location.pathname === path;

  return (
    <AppBar position="static" sx={{ background: 'linear-gradient(45deg, #1a1a2e 30%, #16213e 90%)' }}>
      <Toolbar>
        <Typography
          variant="h6"
          component={Link}
          to="/"
          sx={{
            flexGrow: 1,
            textDecoration: 'none',
            color: 'inherit',
            display: 'flex',
            alignItems: 'center',
            gap: 1
          }}
        >
          <RotateLeft sx={{ color: theme.palette.secondary.main }} />
          Retro Planet Tracker
        </Typography>

        {isMobile ? (
          <>
            <IconButton
              size="large"
              edge="end"
              color="inherit"
              aria-label="menu"
              onClick={handleMenuOpen}
            >
              <MenuIcon />
            </IconButton>
            <Menu
              anchorEl={anchorEl}
              open={Boolean(anchorEl)}
              onClose={handleMenuClose}
              anchorOrigin={{
                vertical: 'bottom',
                horizontal: 'right',
              }}
              transformOrigin={{
                vertical: 'top',
                horizontal: 'right',
              }}
            >
              {menuItems.map((item) => (
                <MenuItem
                  key={item.path}
                  component={Link}
                  to={item.path}
                  onClick={handleMenuClose}
                  sx={{
                    backgroundColor: isActive(item.path) ? theme.palette.action.selected : 'transparent',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 1,
                    minWidth: 150
                  }}
                >
                  {item.icon}
                  {item.label}
                </MenuItem>
              ))}
            </Menu>
          </>
        ) : (
          <Box sx={{ display: 'flex', gap: 1 }}>
            {menuItems.map((item) => (
              <Button
                key={item.path}
                component={Link}
                to={item.path}
                color="inherit"
                startIcon={item.icon}
                sx={{
                  borderBottom: isActive(item.path) ? `2px solid ${theme.palette.secondary.main}` : 'none',
                  borderRadius: 0,
                  backgroundColor: isActive(item.path) ? theme.palette.action.hover : 'transparent',
                  '&:hover': {
                    backgroundColor: theme.palette.action.hover,
                  }
                }}
              >
                {item.label}
              </Button>
            ))}
          </Box>
        )}
      </Toolbar>
    </AppBar>
  );
};

export default Navbar;
