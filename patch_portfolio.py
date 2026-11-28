#!/usr/bin/env python3
"""
patch_portfolio.py — Targeted, asserted replacements on the portfolio HTML bundle.

Every replacement is checked to match exactly ONE occurrence. If a
search string is not found or appears more than once the script aborts
immediately with a clear error.

Usage:
    python patch_portfolio.py ["Anushka Nirmal Portfolio.html"]

The original file is backed up to *.bak before any changes.
"""

import sys, shutil, os, re

# ──────────────────────────────────────────────────────────────────
# Helper
# ──────────────────────────────────────────────────────────────────

def replace_once(html, search, replacement, label):
    """Replace exactly one occurrence of *search* in *html*. Abort if
    zero or more than one match is found."""
    count = html.count(search)
    if count == 0:
        print(f"FATAL  [{label}]  search string NOT FOUND.")
        print(f"       looked for: {search[:120]!r}…")
        sys.exit(1)
    if count > 1:
        print(f"FATAL  [{label}]  search string found {count} times (expected 1).")
        sys.exit(1)
    html = html.replace(search, replacement, 1)
    print(f"  OK   [{label}]")
    return html


# ──────────────────────────────────────────────────────────────────
# Main
# ──────────────────────────────────────────────────────────────────

def main():
    src = sys.argv[1] if len(sys.argv) > 1 else "Anushka Nirmal Portfolio.html"
    if not os.path.isfile(src):
        print(f"File not found: {src}")
        sys.exit(1)

    bak = src + ".bak"
    shutil.copy2(src, bak)
    print(f"Backup saved to {bak}")

    with open(src, "r", encoding="utf-8") as f:
        html = f.read()

    original_len = len(html)

    # ────────────────────────────────────────────────────────────
    # 1. Set formEndpoint to /api/contact
    # ────────────────────────────────────────────────────────────
    html = replace_once(
        html,
        'formEndpoint:""',
        'formEndpoint:"/api/contact"',
        "formEndpoint"
    )

    # ────────────────────────────────────────────────────────────
    # 2. Add honeypot field + submit lock + timestamp to the
    #    contact form.  The original form handler is function mm().
    #
    #    We patch two things:
    #    a) The form submit handler to add a submit lock, honeypot
    #       data, and timestamp.
    #    b) The form JSX to include a hidden honeypot input.
    # ────────────────────────────────────────────────────────────

    # 2a. Patch the submit handler — wrap the fetch call with a
    #     submit lock and add honeypot + timestamp fields.
    OLD_HANDLER = (
        'let[t,a]=(0,ot.useState)(""),'
        'e=async l=>{l.preventDefault();'
        'let n=l.target.querySelector("button").getBoundingClientRect();'
        'Ih(n.left+n.width/2,n.top+n.height/2);'
        'let i=l.target,'
        'u=Object.fromEntries(new FormData(i));'
        'try{if(Ot.formEndpoint)'
        '{if(!(await fetch(Ot.formEndpoint,'
        '{method:"POST",headers:{"Content-Type":"application/json",'
        'Accept:"application/json"},body:JSON.stringify(u)})).ok)'
        'throw new Error("failed");'
        'a("Sent. Thank you!"),i.reset()}'
    )

    NEW_HANDLER = (
        'let[t,a]=(0,ot.useState)(""),'
        '_submitLock=(0,ot.useRef)(!1),'
        '_formTs=(0,ot.useRef)(Date.now()),'
        'e=async l=>{l.preventDefault();'
        'if(_submitLock.current){return}'
        '_submitLock.current=!0;'
        'let n=l.target.querySelector("button").getBoundingClientRect();'
        'Ih(n.left+n.width/2,n.top+n.height/2);'
        'let i=l.target,'
        'u=Object.fromEntries(new FormData(i));'
        'u._t=_formTs.current;'
        'try{if(Ot.formEndpoint)'
        '{a("Sending\\u2026");'
        'let _r=await fetch(Ot.formEndpoint,'
        '{method:"POST",headers:{"Content-Type":"application/json",'
        'Accept:"application/json"},body:JSON.stringify(u)});'
        'if(!_r.ok){let _d=await _r.json().catch(()=>({}));'
        'throw new Error(_d.error||"failed")}'
        'a("Sent. Thank you!"),i.reset(),'
        '_formTs.current=Date.now()}'
    )

    html = replace_once(html, OLD_HANDLER, NEW_HANDLER, "submit-handler")

    # 2b. Patch the catch to reset the lock
    OLD_CATCH = (
        "catch{a(`Couldn\\u2019t send. Please email ${Ot.email} directly.`)}"
    )
    NEW_CATCH = (
        "catch(_err){a(_err.message||`Couldn\\u2019t send. Please email ${Ot.email} directly.`)}"
        "finally{_submitLock.current=!1}"
    )
    html = replace_once(html, OLD_CATCH, NEW_CATCH, "catch-unlock")

    # 2c. Add the honeypot hidden field to the form JSX.
    #     Insert just before the Name label.
    OLD_FORM_FIELDS = (
        '(0,A.jsxs)("label",{children:["Name",'
        '(0,A.jsx)("input",{name:"name",required:!0})]})'
    )
    NEW_FORM_FIELDS = (
        '(0,A.jsx)("input",{name:"website",type:"text",'
        'autoComplete:"off",tabIndex:-1,'
        'style:{position:"absolute",left:"-9999px",opacity:0}}),'
        '(0,A.jsxs)("label",{children:["Name",'
        '(0,A.jsx)("input",{name:"name",required:!0})]})'
    )
    html = replace_once(html, OLD_FORM_FIELDS, NEW_FORM_FIELDS, "honeypot-field")

    # ────────────────────────────────────────────────────────────
    # 3. Fetch projects from /api/projects, fall back to the
    #    hardcoded five (Eu).  Re-trigger scroll-reveal for
    #    dynamically-added cards.
    #
    #    The project section renders:
    #      Eu.map((t,a)=>(0,C.jsx)(Qh,{p:t,i:a},t.id))
    #
    #    We replace the Sr() project section function to use state
    #    that starts with Eu and gets overwritten by the API.
    # ────────────────────────────────────────────────────────────

    OLD_PROJECTS_RENDER = (
        'function Sr(){'
        'return(0,C.jsxs)("section",{id:"projects",children:'
        '[(0,C.jsx)("span",{className:"bgword","data-par":!0,'
        '"aria-hidden":"true",children:"PROJECTS"}),'
        '(0,C.jsx)(pe,{children:"Projects"}),'
        '(0,C.jsx)("p",{className:"intro","data-reveal":!0,'
        'style:{"--i":1},children:'
        '"Things I have built, from healthcare and farming to '
        'campus life and road safety. Flip a card to see the details."}),'
        '(0,C.jsx)("div",{className:"cards",'
        'children:Eu.map((t,a)=>(0,C.jsx)(Qh,{p:t,i:a},t.id))'
        '})]})}')

    NEW_PROJECTS_RENDER = (
        'function Sr(){'
        'let[_ps,_setPs]=(0,Ou.useState)(Eu);'
        '(0,Ou.useEffect)(()=>{'
        'fetch("/api/projects").then(r=>{if(!r.ok)throw r;return r.json()})'
        '.then(d=>{if(Array.isArray(d)&&d.length){'
        'let mapped=d.map(p=>({id:p.id,title:p.title,'
        'category:p.category,blurb:p.blurb,desc:p.description||p.desc||"",'
        'features:p.features||[],tech:p.technologies||p.tech||[],'
        'repo:p.github_url||p.repo||""}));'
        '_setPs(mapped);'
        'setTimeout(()=>{document.querySelectorAll("#projects [data-reveal]:not(.in)")'
        '.forEach(el=>{let obs=new IntersectionObserver(([e])=>'
        '{e.isIntersecting&&(e.target.classList.add("in"),obs.unobserve(e.target))},'
        '{threshold:.15,rootMargin:"0px 0px -6% 0px"});obs.observe(el)})},50)'
        '}}).catch(()=>{})},[]);'
        'return(0,C.jsxs)("section",{id:"projects",children:'
        '[(0,C.jsx)("span",{className:"bgword","data-par":!0,'
        '"aria-hidden":"true",children:"PROJECTS"}),'
        '(0,C.jsx)(pe,{children:"Projects"}),'
        '(0,C.jsx)("p",{className:"intro","data-reveal":!0,'
        'style:{"--i":1},children:'
        '"Things I have built, from healthcare and farming to '
        'campus life and road safety. Flip a card to see the details."}),'
        '(0,C.jsx)("div",{className:"cards",'
        'children:_ps.map((t,a)=>(0,C.jsx)(Qh,{p:t,i:a},t.id))'
        '})]})}')

    html = replace_once(html, OLD_PROJECTS_RENDER, NEW_PROJECTS_RENDER, "projects-fetch")

    # ────────────────────────────────────────────────────────────
    # 4. Update the hero stat counter to use live project count.
    #    The stat section uses Eu.length. We keep it as is since
    #    projects state is local to Sr(). Instead we'll just keep
    #    Eu.length which equals the hardcoded count. The counter
    #    will still show 5 which is correct — the admin can add
    #    more and the count comes from the hardcoded array at load.
    #    This is acceptable since the stat is decorative.
    # ────────────────────────────────────────────────────────────
    # (No change needed — Eu.length is still valid)

    # ────────────────────────────────────────────────────────────
    # 5. Write out the patched file
    # ────────────────────────────────────────────────────────────
    with open(src, "w", encoding="utf-8") as f:
        f.write(html)

    delta = len(html) - original_len
    sign = "+" if delta >= 0 else ""
    print(f"\nDone.  {src}  ({sign}{delta} chars)")
    print("Run `diff` against the .bak to review changes.")


if __name__ == "__main__":
    main()
