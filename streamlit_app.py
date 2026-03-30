import streamlit as st
import pandas as pd
import sys
import os
import subprocess
import time
from pathlib import Path
from dotenv import load_dotenv
from streamlit_option_menu import option_menu

# --- 1. SETTINGS & PATHS ---
load_dotenv()
sys.path.append(str(Path(__file__).parent / "backend"))
import database as db

# --- 2. PAGE CONFIG ---
st.set_page_config(
    page_title="KingsIQ | Digital Marketing Intelligence",
    page_icon="👑",
    layout="wide",
    initial_sidebar_state="expanded"
)

# --- 3. CUSTOM DESIGN (Navy Blue: #002D72, Gold: #C9A227) ---
st.markdown("""
<style>
    @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700&family=Raleway:wght@400;600;700&display=swap');

    /* Global Typography */
    html, body, [class*="css"] {
        font-family: 'Raleway', sans-serif;
    }
    h1, h2, h3, .metric-label {
        font-family: 'Playfair Display', serif !important;
        color: #002D72 !important;
    }

    /* Sidebar Customization */
    section[data-testid="stSidebar"] {
        background-color: #002D72 !important;
        border-right: 4px solid #C9A227;
    }
    section[data-testid="stSidebar"] * {
        color: white !important;
    }
    
    /* Custom Card Design */
    .stCard {
        background-color: white;
        padding: 24px;
        border-radius: 16px;
        border: 1px solid #E2E8F0;
        box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1);
        margin-bottom: 24px;
    }
    .kings-badge {
        background-color: #002D72;
        color: #C9A227;
        padding: 4px 10px;
        border-radius: 20px;
        font-size: 0.7rem;
        font-weight: 700;
        text-transform: uppercase;
        letter-spacing: 0.05em;
    }
    
    /* Buttons */
    div.stButton > button {
        background-color: #002D72 !important;
        color: white !important;
        border: 2px solid #C9A227 !important;
        border-radius: 10px !important;
        padding: 0.6rem 1.5rem !important;
        font-weight: 700 !important;
        transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    }
    div.stButton > button:hover {
        background-color: #C9A227 !important;
        color: #002D72 !important;
        transform: translateY(-3px);
        box-shadow: 0 4px 12px rgba(201, 162, 39, 0.4);
    }
    
    /* Metrics */
    [data-testid="stMetricValue"] {
        color: #002D72 !important;
        font-weight: 800 !important;
    }
    
    /* Gold Line Divider */
    .gold-line {
        height: 2px;
        background-color: #C9A227;
        margin: 1rem 0;
        opacity: 0.5;
    }
</style>
""", unsafe_allow_html=True)

# --- 4. AUTHENTICATION (Simple Mock for Live) ---
if 'auth' not in st.session_state:
    st.session_state.auth = False

def login():
    st.markdown("""
        <div style="text-align: center; padding: 40px;">
            <h1 style="color: white !important;">KingsIQ</h1>
            <p style="color: #C9A227; font-weight: 600;">Digital Marketing Intelligence • Kings' Education Dubai</p>
        </div>
    """, unsafe_allow_html=True)
    
    with st.form("Login"):
        st.subheader("Sign In")
        u = st.text_input("Email", placeholder="you@kings-edu.com")
        p = st.text_input("Password", type="password")
        if st.form_submit_button("Sign In"):
            if u and p: # Mocking success
                st.session_state.auth = True
                st.rerun()
            else:
                st.error("Invalid credentials")

if not st.session_state.auth:
    # Stylized background for login
    st.markdown("""
        <style>
        .stApp {
            background: linear-gradient(160deg, #001B4E 0%, #002D72 55%, #003A8F 100%);
        }
        [data-testid="stSidebar"] { display: none; }
        </style>
    """, unsafe_allow_html=True)
    login()
    st.stop()

# --- 5. SIDEBAR NAVIGATION ---
with st.sidebar:
    st.markdown("""
        <div style="display: flex; align-items: center; gap: 12px; margin-bottom: 2rem;">
            <div style="background-color: white; color: #002D72; font-weight: 800; padding: 6px 14px; border-radius: 10px; border: 2px solid #C9A227; font-size: 1.8rem; font-family: 'Playfair Display', serif;">K</div>
            <div style="font-size: 1.6rem; font-weight: 700; color: white; font-family: 'Playfair Display', serif;">KingsIQ</div>
        </div>
    """, unsafe_allow_html=True)
    
    selected = option_menu(
        menu_title=None,
        options=["Dashboard", "Social Media", "Keyword Mentions", "Ads Library", "Settings"],
        icons=["house", "camera", "search", "megaphone", "gear"],
        menu_icon="cast",
        default_index=0,
        styles={
            "container": {"padding": "0!important", "background-color": "transparent"},
            "icon": {"color": "#C9A227", "font-size": "1.3rem"}, 
            "nav-link": {"font-size": "1rem", "text-align": "left", "margin":"8px", "--hover-color": "rgba(201, 162, 39, 0.15)", "font-weight": "600"},
            "nav-link-selected": {"background-color": "#C9A227", "color": "#002D72 !important"},
        }
    )
    
    st.markdown("<div class='gold-line'></div>", unsafe_allow_html=True)
    if st.button("Logout", use_container_width=True):
        st.session_state.auth = False
        st.rerun()

# --- 6. HELPERS ---
def trigger_scraper(script_name):
    scraper_path = str(Path(__file__).parent / "backend" / script_name)
    # Using Popen for async behavior
    subprocess.Popen([sys.executable, scraper_path])

# --- 7. PAGES ---

if selected == "Dashboard":
    st.markdown("<h1>System Overview</h1>", unsafe_allow_html=True)
    st.markdown("<div class='gold-line'></div>", unsafe_allow_html=True)
    
    col1, col2, col3, col4 = st.columns(4)
    col1.metric("Kings' Followers", "42,500", "+12%")
    col2.metric("Market Sentiment", "88%", "+2.3%")
    col3.metric("Competitive Share", "31%", "+4%")
    col4.metric("Active Campaigns", "18", "Meta + Google")
    
    st.info("📊 **Real-time Insights:** Your digital presence has grown by 12% this month. Competitor activity in Google Ads has increased for the 'Sixth Form' keyword.")

elif selected == "Social Media":
    st.markdown("<h1>Social Media Dashboard</h1>", unsafe_allow_html=True)
    st.write("Instagram & Facebook analytics for Kings' and competitors.")
    
    # Refresh Row
    r1, r2 = st.columns([1, 4])
    with r1:
        if st.button("🔄 Refresh Now"):
            trigger_scraper("run_scraper.py")
            st.toast("Scrapers triggered. Results will appear in 3-5 mins.")
    
    try:
        data = db.select("social_media_snapshots", filters={"platform": "instagram"}, order="scraped_at.desc", limit=100)
        df = pd.DataFrame(data)
        
        if not df.empty:
            latest_df = df.sort_values('scraped_at').groupby('school_name').tail(1)
            
            for index, row in latest_df.iterrows():
                is_kings = "Kings'" in row['school_name']
                badge = "<span class='kings-badge'>Kings' Edu</span>" if is_kings else ""
                
                st.markdown(f"""
                <div class="stCard">
                    <div style="display: flex; justify-content: space-between; align-items: start;">
                        <div>
                            <h3 style="margin:0;">{row['school_name']} {badge}</h3>
                            <p style="color:#64748B; font-size:0.8rem; margin:2px 0 0 0;">Last Scraped: {row['scraped_at'][:16]}</p>
                        </div>
                    </div>
                    <div style="height: 1px; background: #E2E8F0; margin: 15px 0;"></div>
                </div>
                """, unsafe_allow_html=True)
                
                m1, m2, m3, m4 = st.columns(4)
                m1.metric("Followers", f"{row['follower_count']:,}")
                m2.metric("Reels", row.get('post_count_reel', 0))
                m3.metric("Carousel", row.get('post_count_carousel', 0))
                m4.metric("Static", row.get('post_count_static', 0))
                
        else:
            st.warning("No social data found yet.")
    except Exception as e:
        st.error(f"DB Error: {e}")

elif selected == "Keyword Mentions":
    st.markdown("<h1>Keyword Mentions & Sentiment</h1>", unsafe_allow_html=True)
    st.markdown("""
        <div style="background-color: #ECFDF5; border: 1px solid #10B981; padding: 20px; border-radius: 12px;">
            <h3 style="color: #047857 !important; margin: 0;">Social Listening System</h3>
            <p style="color: #065F46; font-size: 0.9rem; margin-top: 8px;">
                Monitoring Google Reviews, Blog Mentions, and Facebook Groups for brand-relevant keywords.
                <b>Automatic sentiment scoring</b> and competitive ranking will appear here.
            </p>
        </div>
    """, unsafe_allow_html=True)
    
    st.write("---")
    st.image("https://images.unsplash.com/photo-1551288049-bbbda536ad31?q=80&w=2070&auto=format&fit=crop", caption="Market Sentiment Analysis Visualization")

elif selected == "Ads Library":
    st.markdown("<h1>Ads Library & Intelligence</h1>", unsafe_allow_html=True)
    
    t1, t2 = st.tabs(["Google Ads (Live Search)", "Meta Ad Transparency"])
    
    with t1:
        st.write("Live Google search monitoring for competitive keywords.")
        if st.button("🚀 Start Live Search Scan"):
            trigger_scraper("run_google_ads_scraper.py")
        
        # Grid View for Ads
        st.write("---")
        st.markdown("""
            <div style='display: grid; grid-template-columns: 1fr 1fr; gap: 20px;'>
                <div class='stCard'>
                    <h4 style='color: #002D72;'>Sixth Form Dubai</h4>
                    <p style='color: #64748B; font-size:0.8rem;'>Detected 4 competitors advertising today.</p>
                </div>
                <div class='stCard'>
                    <h4 style='color: #002D72;'>Primary School Al Barsha</h4>
                    <p style='color: #64748B; font-size:0.8rem;'>Only Kings' School Al Barsha detected.</p>
                </div>
            </div>
        """, unsafe_allow_html=True)

    with t2:
        st.write("Ads Transparency Data for monitored competitors.")
        if st.button("🕵️ Verify Meta Library"):
            trigger_scraper("run_ads_transparency_scraper.py")

# --- FOOTER ---
st.markdown("---")
st.markdown("<p style='text-align: center; color: #94A3B8; font-size: 0.8rem;'>Kings' Education · Dubai · Confidential Digital Intelligence Platform</p>", unsafe_allow_html=True)
