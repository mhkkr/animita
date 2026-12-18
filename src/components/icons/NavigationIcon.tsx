import React from "react";
import {
  MdClose,
  MdArrowBack,
  MdArrowDropDown,
  MdArrowDropUp,
  MdChevronLeft,
  MdChevronRight,
  MdMoreHoriz,
  MdList,
  MdPlayArrow,
  MdOutlinePlayArrow,
  MdPerson,
  MdOutlinePerson,
  MdSettings,
  MdOutlineSettings,
  MdHistory,
  MdOutlineHistory,
  MdCalendarMonth,
  MdExplore,
  MdOutlineExplore,
  MdSearch,
  MdOutlineSearch,
  MdVideoLibrary,
  MdOutlineVideoLibrary,
} from "react-icons/md";
import { HiTv, HiOutlineTv } from "react-icons/hi2";

type Props = React.ComponentPropsWithoutRef<"svg">;

export default function NavigationIcon(props: Props) {
  switch (props.id) {
    case "close": return <MdClose {...props} />;
    case "arrow_back": return <MdArrowBack {...props} />;
    case "arrow_drop_down": return <MdArrowDropDown {...props} />;
    case "arrow_drop_up": return <MdArrowDropUp {...props} />;
    case "chevron_left": return <MdChevronLeft {...props} />;
    case "chevron_right": return <MdChevronRight {...props} />;
    case "more_horiz": return <MdMoreHoriz {...props} />;
    case "list": return <MdList {...props} />;
    case "play": return <MdPlayArrow {...props} />;
    case "play_outline": return <MdOutlinePlayArrow {...props} />;
    case "person": return <MdPerson {...props} />;
    case "person_outline": return <MdOutlinePerson {...props} />;
    case "settings": return <MdSettings {...props} />;
    case "settings_outline": return <MdOutlineSettings {...props} />;
    case "history": return <MdHistory {...props} />;
    case "history_outline": return <MdOutlineHistory {...props} />;
    case "calendar": return <MdCalendarMonth {...props} />;
    case "tv": return <HiTv {...props} />;
    case "tv_outline": return <HiOutlineTv {...props} />;
    case "explore": return <MdExplore {...props} />;
    case "explore_outline": return <MdOutlineExplore {...props} />;
    case "search": return <MdSearch {...props} />;
    case "search_outline": return <MdOutlineSearch {...props} />;
    case "library": return <MdVideoLibrary {...props} />;
    case "library_outline": return <MdOutlineVideoLibrary {...props} />;
  }
  return <></>;
}