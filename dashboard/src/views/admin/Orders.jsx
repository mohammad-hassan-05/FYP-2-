import React, { useEffect, useState } from "react";
import { LuArrowDown10 } from "react-icons/lu";
import { Link } from "react-router-dom";
import Pagination from "../Pagination";
import { useDispatch, useSelector } from "react-redux";
import { get_admin_orders } from "../../store/Reducers/OrderReducer";

const Orders = () => {
  const dispatch = useDispatch();

  const [currentPage, setCurrentPage] = useState(1);
  const [searchValue, setSearchValue] = useState("");
  const [parPage, setParPage] = useState(5);
  const [show, setShow] = useState(null);

  const { myOrders, totalOrder } = useSelector((state) => state.order);

  useEffect(() => {
    const obj = {
      parPage: parseInt(parPage),
      page: parseInt(currentPage),
      searchValue,
    };

    dispatch(get_admin_orders(obj));
  }, [searchValue, currentPage, parPage, dispatch]);

  return (
    <div className="px-2 lg:px-7 pt-5">
      <div className="w-full p-4 bg-[#1a6b3c] rounded-md">
        <div className="flex justify-between items-center">
          <select
            onChange={(e) => {
              setParPage(parseInt(e.target.value));
              setCurrentPage(1);
            }}
            value={parPage}
            className="px-4 py-2 focus:border-white outline-none bg-[#145a30] border border-[#2d9e5f]/40 rounded-md text-white"
          >
            <option value="5">5</option>
            <option value="10">10</option>
            <option value="20">20</option>
          </select>

          <input
            onChange={(e) => {
              setSearchValue(e.target.value);
              setCurrentPage(1);
            }}
            value={searchValue}
            className="px-4 py-2 focus:border-white outline-none bg-[#145a30] border border-[#2d9e5f]/40 rounded-md text-white placeholder-green-300"
            type="text"
            placeholder="search"
          />
        </div>

        <div className="relative mt-5 overflow-x-auto">
          <div className="w-full text-sm text-left text-white">
            <div className="text-sm text-white uppercase border-b border-[#2d9e5f]/40">
              <div className="flex justify-between items-center">
                <div className="py-3 w-[25%] font-bold">Order id</div>
                <div className="py-3 w-[13%] font-bold">Price</div>
                <div className="py-3 w-[18%] font-bold">Payment Status</div>
                <div className="py-3 w-[18%] font-bold">Order Status</div>
                <div className="py-3 w-[18%] font-bold">Action</div>
                <div className="py-3 w-[8%] font-bold">
                  <LuArrowDown10 />
                </div>
              </div>
            </div>

            {myOrders?.map((o) => (
              <div key={o._id} className="text-white">
                <div className="flex justify-between items-start border-b border-[#2d9e5f]/40">
                  <div className="py-3 w-[25%] font-medium whitespace-nowrap">
                    #{o._id}
                  </div>

                  <div className="py-3 w-[13%] font-medium">${o.price}</div>

                  <div className="py-3 w-[18%] font-medium">
                    {o.payment_status}
                  </div>

                  <div className="py-3 w-[18%] font-medium">
                    {o.delivery_status}
                  </div>

                  <div className="py-3 w-[18%] font-medium">
                    <Link to={`/admin/dashboard/order/details/${o._id}`}>
                      View
                    </Link>
                  </div>

                  <div
                    onClick={() => setShow(show === o._id ? null : o._id)}
                    className="py-3 w-[8%] font-medium cursor-pointer"
                  >
                    <LuArrowDown10 />
                  </div>
                </div>

                <div
                  className={
                    show === o._id
                      ? "block border-b border-[#2d9e5f]/40 bg-[#2d9e5f]/20"
                      : "hidden"
                  }
                >
                  {o.suborder?.map((so) => (
                    <div
                      key={so._id}
                      className="flex justify-start items-start border-b border-[#2d9e5f]/40"
                    >
                      <div className="py-3 w-[25%] font-medium whitespace-nowrap pl-3">
                        #{so._id}
                      </div>

                      <div className="py-3 w-[13%] font-medium">
                        ${so.price}
                      </div>

                      <div className="py-3 w-[18%] font-medium">
                        {so.payment_status}
                      </div>

                      <div className="py-3 w-[18%] font-medium">
                        {so.delivery_status}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        {totalOrder <= parPage ? (
          ""
        ) : (
          <div className="w-full flex justify-end mt-4 bottom-4 right-4">
            <Pagination
              pageNumber={currentPage}
              setPageNumber={setCurrentPage}
              totalItem={totalOrder}
              parPage={parPage}
              showItem={4}
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default Orders;
