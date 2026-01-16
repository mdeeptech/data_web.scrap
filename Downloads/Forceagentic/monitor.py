import streamlit as st
import feedparser
import urllib.parse
from streamlit.components.v1 import html

# --- 1. SYSTEM CONFIGURATION ---
st.set_page_config(page_title="STRATCOM MISSION NODE", layout="wide")

# --- 2. REFINED ARMY TACTICAL UI ---
st.markdown("""
    <style>
    /* Olive Green Background and Beige Text */
    .stApp { background-color: #3b4232; color: #f5f5dc; font-family: sans-serif; }
    
    /* Top Bar matches Sidebar Crimson */
    header[data-testid="stHeader"] { background-color: #7a0000 !important; }

    /* Sidebar - Crimson Red */
    section[data-testid="stSidebar"] { 
        background-color: #7a0000 !important; 
        border-right: 2px solid #d4af37; 
    }
    
    /* Logo Styling - Small and Round */
    .logo-container {
        display: flex;
        justify-content: center;
        padding: 20px 0;
    }
    .round-logo {
        border-radius: 50%;
        width: 110px;
        height: 110px;
        object-fit: cover;
        border: 2px solid #d4af37;
        /* Removed white background to let the crimson show through */
    }

    /* Force Sidebar Text to White */
    section[data-testid="stSidebar"] * { color: white !important; }

    /* Intel Cards */
    .intel-unit { 
        border: 1px solid #4b5340; border-left: 6px solid #d4af37; 
        padding: 15px; margin-bottom: 10px; background: #444b3a;
        color: #f5f5dc;
    }
    .flash-alert { border-left: 6px solid #ff4b4b !important; background: #4d3a3a !important; }
    .alert-tag { color: #ff4b4b; font-weight: bold; font-size: 0.8em; display: block; }
    .source-tag { background-color: #2b3024; color: #d4af37; padding: 2px 8px; border: 1px solid #d4af37; font-size: 0.7em; }
    h4 { color: #ffffff !important; margin: 5px 0 !important; }
    
    /* Input Box Styling */
    .stTextInput input { background-color: #f5f5dc !important; color: #2b3024 !important; }
    </style>
    """, unsafe_allow_html=True)

# --- 3. SIDEBAR TELEMETRY ---
with st.sidebar:
    # --- LOGO SECTION ---
    # Using the specific URL provided
    LOGO_URL = "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQR0sXDLcezhD28B_3itC2MjQG96uiuxNWqtQ&s" 
    
    st.markdown(f'''
        <div class="logo-container">
            <img src="{LOGO_URL}" class="round-logo">
        </div>
    ''', unsafe_allow_html=True)

    st.markdown("<h3 style='text-align:center;'>SYSTEM STATUS</h3>", unsafe_allow_html=True)
    
    clock_code = '<div style="color:#00FF00; font-family:monospace; font-size:16px; border:1px solid #d4af37; padding:15px; text-align:center; background:#2b3024; border-radius:4px;"><div id="clock">SYNCING...</div></div><script>setInterval(() => { const n = new Date(); document.getElementById("clock").innerHTML = n.toLocaleString("en-GB", {timeZone: "Asia/Kolkata", hour12: false}); }, 1000);</script>'
    html(clock_code, height=100)
    
    st.divider()
    st.markdown("<p style='font-size:0.8em; text-align:center;'>AUTHORIZED FEEDS:<br>TOI | HINDU | IE | HT</p>", unsafe_allow_html=True)

# --- 4. MAIN COMMAND INTERFACE ---
st.title("🛡️ STRATCOM MISSION NODE")

THREATS = ["terrorist", "militant", "bomb", "blast", "attack", "encounter", "strike", "terror", "ied", "killed", "clash"]
DOMAINS = ["timesofindia.indiatimes.com", "thehindu.com", "indianexpress.com", "hindustantimes.com"]

target = st.text_input("🔍 TARGET VECTOR", placeholder="Search by topics...")

if target:
    site_query = " OR ".join([f"site:{d}" for d in DOMAINS])
    full_url = f"https://news.google.com/rss/search?q={urllib.parse.quote(target + ' (' + site_query + ') when:1d')}&hl=en-IN&gl=IN&ceid=IN:en"
    
    with st.spinner("QUERYING..."):
        feed = feedparser.parse(full_url)
    
    if not feed.entries:
        st.error("NO DATA DETECTED.")
    else:
        for entry in feed.entries[:15]:
            is_red = any(word in entry.title.lower() for word in THREATS)
            box_type = "flash-alert" if is_red else ""
            header = "<span class='alert-tag'>🚨 PRIORITY ALERT</span>" if is_red else ""
            src = entry.source.get('title', 'SOURCE').upper()

            ui_html = f"<div class='intel-unit {box_type}'>{header}<span class='source-tag'>{src}</span><h4>{entry.title}</h4><p style='color:#d4af37; font-size:0.8em;'>{entry.published}</p></div>"
            st.markdown(ui_html, unsafe_allow_html=True)
            st.link_button("VIEW REPORT", entry.link)